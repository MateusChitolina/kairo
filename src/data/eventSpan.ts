import { CalendarEvent } from '@/data/types';
import { addDays, daysBetween, toDateKey } from '@/utils/date';

// Dias locais (AAAA-MM-DD, inclusivos) que a primeira ocorrência do compromisso ocupa.
export function eventDateSpan(
  event: Pick<CalendarEvent, 'all_day' | 'start_date' | 'end_date' | 'starts_at' | 'ends_at'>,
): { start: string; end: string } {
  if (event.all_day) return { start: event.start_date!, end: event.end_date! };
  const startsAt = new Date(event.starts_at!);
  const endsAt = new Date(event.ends_at!);
  const start = toDateKey(startsAt);
  // Terminar exatamente à meia-noite não ocupa o dia seguinte.
  const end = endsAt > startsAt ? toDateKey(new Date(endsAt.getTime() - 1)) : start;
  return { start, end: end < start ? start : end };
}

export function mayOccurInRange(event: CalendarEvent, start: string, end: string): boolean {
  const span = eventDateSpan(event);
  if (span.start > end) return false;
  if (!event.recurrence_freq) return span.end >= start;
  if (!event.recurrence_until) return true;
  // Uma ocorrência que começa antes do intervalo pode ainda estar em andamento nele.
  return event.recurrence_until >= addDays(start, -daysBetween(span.start, span.end));
}
