import { eventDateSpan } from '@/data/eventSpan';
import { CalendarEvent, EventException } from '@/data/types';
import { addDays, addMonthsClamped, dateKeyParts, daysBetween, monthsBetween } from '@/utils/date';

// Uma ocorrência concreta de um compromisso, já com exceções aplicadas.
export type Occurrence = {
  key: string;
  event: CalendarEvent;
  // Data original da ocorrência na série (identifica a exceção).
  occurrenceDate: string;
  title: string;
  cor: string | null;
  allDay: boolean;
  startDate: string;
  endDate: string;
  startsAt: Date | null;
  endsAt: Date | null;
  location: string | null;
  note: string | null;
  isRecurring: boolean;
  isHoliday: boolean;
};

// Início da n-ésima ocorrência (n = 0 é o próprio início da série). Mês e ano são
// calculados a partir do início original para não acumular o ajuste de fim de mês
// (31/jan -> 28/fev -> 31/mar, e não 28/mar).
export function nthOccurrenceStart(event: CalendarEvent, seriesStart: string, n: number): string {
  const interval = Math.max(1, event.recurrence_interval);
  const { day } = dateKeyParts(seriesStart);
  switch (event.recurrence_freq) {
    case 'daily':
      return addDays(seriesStart, n * interval);
    case 'weekly':
      return addDays(seriesStart, n * interval * 7);
    case 'monthly':
      return addMonthsClamped(seriesStart, n * interval, day);
    case 'yearly':
      return addMonthsClamped(seriesStart, n * interval * 12, day);
    default:
      return seriesStart;
  }
}

// Primeiro n cuja ocorrência pode alcançar rangeStart, para não percorrer anos de
// repetições diárias desde o início da série.
function firstCandidateIndex(
  event: CalendarEvent,
  seriesStart: string,
  rangeStart: string,
  spanDays: number,
): number {
  const interval = Math.max(1, event.recurrence_interval);
  const target = addDays(rangeStart, -spanDays);
  if (target <= seriesStart) return 0;
  switch (event.recurrence_freq) {
    case 'daily':
      return Math.max(0, Math.floor(daysBetween(seriesStart, target) / interval) - 1);
    case 'weekly':
      return Math.max(0, Math.floor(daysBetween(seriesStart, target) / (7 * interval)) - 1);
    case 'monthly':
      return Math.max(0, Math.floor(monthsBetween(seriesStart, target) / interval) - 1);
    case 'yearly':
      return Math.max(0, Math.floor(monthsBetween(seriesStart, target) / (12 * interval)) - 1);
    default:
      return 0;
  }
}

function shiftInstant(instant: Date, days: number): Date {
  return new Date(
    instant.getFullYear(),
    instant.getMonth(),
    instant.getDate() + days,
    instant.getHours(),
    instant.getMinutes(),
    instant.getSeconds(),
  );
}

function baseOccurrence(event: CalendarEvent, occurrenceStart: string): Occurrence {
  const span = eventDateSpan(event);
  const shift = daysBetween(span.start, occurrenceStart);
  return {
    key: `${event.id}:${occurrenceStart}`,
    event,
    occurrenceDate: occurrenceStart,
    title: event.title,
    cor: event.cor,
    allDay: event.all_day,
    startDate: occurrenceStart,
    endDate: addDays(span.end, shift),
    startsAt: event.starts_at ? shiftInstant(new Date(event.starts_at), shift) : null,
    endsAt: event.ends_at ? shiftInstant(new Date(event.ends_at), shift) : null,
    location: event.location,
    note: event.note,
    isRecurring: !!event.recurrence_freq,
    isHoliday: false,
  };
}

function applyException(occurrence: Occurrence, exception: EventException): Occurrence {
  const result = {
    ...occurrence,
    title: exception.title ?? occurrence.title,
    cor: exception.cor ?? occurrence.cor,
    location: exception.location ?? occurrence.location,
    note: exception.note ?? occurrence.note,
  };
  if (occurrence.allDay && exception.start_date && exception.end_date) {
    result.startDate = exception.start_date;
    result.endDate = exception.end_date;
  }
  if (!occurrence.allDay && exception.starts_at && exception.ends_at) {
    const span = eventDateSpan({
      all_day: false,
      start_date: null,
      end_date: null,
      starts_at: exception.starts_at,
      ends_at: exception.ends_at,
    });
    result.startsAt = new Date(exception.starts_at);
    result.endsAt = new Date(exception.ends_at);
    result.startDate = span.start;
    result.endDate = span.end;
  }
  return result;
}

export function expandEvent(
  event: CalendarEvent,
  exceptions: EventException[],
  rangeStart: string,
  rangeEnd: string,
): Occurrence[] {
  const span = eventDateSpan(event);
  const spanDays = daysBetween(span.start, span.end);
  const byDate = new Map(exceptions.map((item) => [item.occurrence_date, item]));
  const result: Occurrence[] = [];

  const push = (occurrenceStart: string) => {
    const exception = byDate.get(occurrenceStart);
    if (exception?.kind === 'skipped') return;
    const occurrence = exception
      ? applyException(baseOccurrence(event, occurrenceStart), exception)
      : baseOccurrence(event, occurrenceStart);
    if (occurrence.startDate <= rangeEnd && occurrence.endDate >= rangeStart) {
      result.push(occurrence);
    }
  };

  if (!event.recurrence_freq) {
    push(span.start);
    return result;
  }

  // Uma ocorrência alterada pode ter sido movida para dentro do intervalo mesmo que a
  // data original esteja fora; o laço abaixo só vê as datas originais próximas.
  const visited = new Set<string>();
  for (let n = firstCandidateIndex(event, span.start, rangeStart, spanDays); ; n++) {
    const occurrenceStart = nthOccurrenceStart(event, span.start, n);
    if (occurrenceStart > rangeEnd) break;
    if (event.recurrence_until && occurrenceStart > event.recurrence_until) break;
    visited.add(occurrenceStart);
    push(occurrenceStart);
  }
  for (const exception of exceptions) {
    if (exception.kind === 'overridden' && !visited.has(exception.occurrence_date)) {
      push(exception.occurrence_date);
    }
  }
  return result;
}

// Ordem dentro de um dia: dia inteiro e vários dias primeiro (os mais longos antes),
// depois por horário.
export function compareOccurrences(a: Occurrence, b: Occurrence): number {
  const aBlock = a.allDay || a.endDate > a.startDate;
  const bBlock = b.allDay || b.endDate > b.startDate;
  if (aBlock !== bBlock) return aBlock ? -1 : 1;
  if (a.startDate !== b.startDate) return a.startDate < b.startDate ? -1 : 1;
  if (aBlock) {
    const lengthDiff = daysBetween(b.startDate, b.endDate) - daysBetween(a.startDate, a.endDate);
    if (lengthDiff !== 0) return lengthDiff;
  }
  const aTime = a.startsAt?.getTime() ?? 0;
  const bTime = b.startsAt?.getTime() ?? 0;
  if (aTime !== bTime) return aTime - bTime;
  return a.title.localeCompare(b.title, 'pt-BR');
}

export function occurrencesOnDay<T extends Occurrence>(occurrences: T[], day: string): T[] {
  return occurrences
    .filter((item) => item.startDate <= day && item.endDate >= day)
    .sort(compareOccurrences);
}

export function groupByDay<T extends Occurrence>(
  occurrences: T[],
  days: string[],
): Map<string, T[]> {
  const map = new Map<string, T[]>(days.map((day) => [day, []]));
  for (const occurrence of occurrences) {
    for (let day = occurrence.startDate; day <= occurrence.endDate; day = addDays(day, 1)) {
      map.get(day)?.push(occurrence);
    }
  }
  map.forEach((list) => list.sort(compareOccurrences));
  return map;
}
