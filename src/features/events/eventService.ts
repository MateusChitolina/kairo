import { repositories } from '@/data';
import { eventDateSpan } from '@/data/eventSpan';
import { AppearanceSettings, CalendarEvent, EventInput, RecurrenceFreq } from '@/data/types';
import { addDays, combineDateAndTime, daysBetween, timeOfDay, toDateKey } from '@/utils/date';

// O que o formulário edita. Datas em 'AAAA-MM-DD' e horários em 'HH:mm' locais.
export type EventDraft = {
  title: string;
  calendar_id: string;
  cor: string | null;
  all_day: boolean;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  recurrence_freq: RecurrenceFreq | null;
  recurrence_interval: number;
  recurrence_until: string | null;
  location: string;
  note: string;
  reminders: number[];
};

export type EditScope = 'one' | 'following' | 'all';

export type DraftErrors = Partial<Record<'title' | 'end' | 'interval' | 'until', string>>;

function nextHalfHour(): string {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const rounded = Math.min(23 * 60, Math.ceil((minutes + 1) / 30) * 30);
  return `${String(Math.floor(rounded / 60)).padStart(2, '0')}:${String(rounded % 60).padStart(2, '0')}`;
}

function plusOneHour(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const total = Math.min(23 * 60 + 59, hours * 60 + minutes + 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function newDraft(
  date: string,
  calendarId: string,
  settings: Pick<AppearanceSettings, 'default_reminders'>,
): EventDraft {
  const startTime = nextHalfHour();
  return {
    title: '',
    calendar_id: calendarId,
    cor: null,
    all_day: false,
    startDate: date,
    endDate: date,
    startTime,
    endTime: plusOneHour(startTime),
    recurrence_freq: null,
    recurrence_interval: 1,
    recurrence_until: null,
    location: '',
    note: '',
    reminders: settings.default_reminders,
  };
}

// Rascunho de uma ocorrência específica: as datas são as da ocorrência, não as do
// início da série.
export function draftFromOccurrence(
  event: CalendarEvent,
  occurrence: {
    title: string;
    cor: string | null;
    startDate: string;
    endDate: string;
    startsAt: Date | null;
    endsAt: Date | null;
    location: string | null;
    note: string | null;
  },
  reminders: number[],
): EventDraft {
  return {
    title: occurrence.title,
    calendar_id: event.calendar_id,
    cor: occurrence.cor,
    all_day: event.all_day,
    startDate: occurrence.startDate,
    endDate: event.all_day
      ? occurrence.endDate
      : occurrence.endsAt
        ? toDateKey(occurrence.endsAt)
        : occurrence.startDate,
    startTime: occurrence.startsAt ? timeOfDay(occurrence.startsAt) : '09:00',
    endTime: occurrence.endsAt ? timeOfDay(occurrence.endsAt) : '10:00',
    recurrence_freq: event.recurrence_freq,
    recurrence_interval: event.recurrence_interval,
    recurrence_until: event.recurrence_until,
    location: occurrence.location ?? '',
    note: occurrence.note ?? '',
    reminders,
  };
}

export function validateDraft(draft: EventDraft): DraftErrors {
  const errors: DraftErrors = {};
  if (!draft.title.trim()) errors.title = 'Dê um título ao compromisso.';
  if (draft.all_day) {
    if (draft.endDate < draft.startDate) errors.end = 'O fim não pode ser antes do início.';
  } else {
    const start = combineDateAndTime(draft.startDate, draft.startTime);
    const end = combineDateAndTime(draft.endDate, draft.endTime);
    if (end < start) errors.end = 'O fim não pode ser antes do início.';
  }
  if (draft.recurrence_freq) {
    if (!Number.isInteger(draft.recurrence_interval) || draft.recurrence_interval < 1) {
      errors.interval = 'Use um número inteiro a partir de 1.';
    }
    if (draft.recurrence_until && draft.recurrence_until < draft.startDate) {
      errors.until = 'O fim da repetição não pode ser antes do início.';
    }
  }
  return errors;
}

type TimeFields = Pick<CalendarEvent, 'start_date' | 'end_date' | 'starts_at' | 'ends_at'>;

// Horários do rascunho deslocados para começar em 'start' (mesma duração).
function timeFields(draft: EventDraft, start: string = draft.startDate): TimeFields {
  const shift = daysBetween(draft.startDate, start);
  if (draft.all_day) {
    return {
      start_date: start,
      end_date: addDays(draft.endDate, shift),
      starts_at: null,
      ends_at: null,
    };
  }
  return {
    start_date: null,
    end_date: null,
    starts_at: combineDateAndTime(start, draft.startTime).toISOString(),
    ends_at: combineDateAndTime(addDays(draft.endDate, shift), draft.endTime).toISOString(),
  };
}

function eventFields(draft: EventDraft, start?: string): Omit<EventInput, 'import_uid'> {
  return {
    calendar_id: draft.calendar_id,
    title: draft.title.trim(),
    cor: draft.cor,
    all_day: draft.all_day,
    ...timeFields(draft, start),
    location: draft.location.trim() || null,
    note: draft.note.trim() || null,
    recurrence_freq: draft.recurrence_freq,
    recurrence_interval: draft.recurrence_freq ? draft.recurrence_interval : 1,
    recurrence_until: draft.recurrence_freq ? draft.recurrence_until : null,
  };
}

export async function createEvent(draft: EventDraft): Promise<CalendarEvent> {
  const event = await repositories.events.create({ ...eventFields(draft), import_uid: null });
  await repositories.reminders.set(event.id, draft.reminders);
  return event;
}

// Mudanças que não fazem sentido numa única ocorrência: nesses casos o app só
// oferece "Este e os seguintes" e "Todos".
export function changesSeries(event: CalendarEvent, draft: EventDraft): boolean {
  return (
    draft.calendar_id !== event.calendar_id ||
    draft.all_day !== event.all_day ||
    draft.recurrence_freq !== event.recurrence_freq ||
    (draft.recurrence_freq !== null &&
      (draft.recurrence_interval !== event.recurrence_interval ||
        draft.recurrence_until !== event.recurrence_until))
  );
}

function recurrenceChanged(event: CalendarEvent, draft: EventDraft): boolean {
  return (
    draft.recurrence_freq !== event.recurrence_freq ||
    draft.recurrence_interval !== event.recurrence_interval
  );
}

export async function updateEvent(
  event: CalendarEvent,
  occurrenceDate: string,
  draft: EventDraft,
  scope: EditScope,
): Promise<void> {
  const seriesStart = eventDateSpan(event).start;

  if (!event.recurrence_freq) {
    await repositories.events.update(event.id, eventFields(draft));
    await repositories.reminders.set(event.id, draft.reminders);
    return;
  }

  if (scope === 'one') {
    const times = timeFields(draft);
    await repositories.events.upsertException({
      event_id: event.id,
      occurrence_date: occurrenceDate,
      kind: 'overridden',
      title: draft.title.trim(),
      cor: draft.cor,
      ...times,
      location: draft.location.trim() || null,
      note: draft.note.trim() || null,
    });
    await repositories.reminders.set(event.id, draft.reminders);
    return;
  }

  if (scope === 'following' && occurrenceDate > seriesStart) {
    await repositories.events.update(event.id, { recurrence_until: addDays(occurrenceDate, -1) });
    await repositories.events.removeExceptions(event.id, occurrenceDate);
    const created = await repositories.events.create({
      ...eventFields(draft),
      import_uid: null,
    });
    await repositories.reminders.set(created.id, draft.reminders);
    return;
  }

  // Todos: a série inteira anda o mesmo tanto que a ocorrência editada andou.
  const newSeriesStart = addDays(seriesStart, daysBetween(occurrenceDate, draft.startDate));
  await repositories.events.update(event.id, eventFields(draft, newSeriesStart));
  if (recurrenceChanged(event, draft) || draft.all_day !== event.all_day) {
    await repositories.events.removeExceptions(event.id);
  }
  await repositories.reminders.set(event.id, draft.reminders);
}

export async function deleteEvent(
  event: CalendarEvent,
  occurrenceDate: string,
  scope: EditScope,
): Promise<void> {
  const seriesStart = eventDateSpan(event).start;
  if (
    !event.recurrence_freq ||
    scope === 'all' ||
    (scope === 'following' && occurrenceDate <= seriesStart)
  ) {
    await repositories.events.remove(event.id);
    return;
  }
  if (scope === 'one') {
    await repositories.events.upsertException({
      event_id: event.id,
      occurrence_date: occurrenceDate,
      kind: 'skipped',
      title: null,
      cor: null,
      start_date: null,
      end_date: null,
      starts_at: null,
      ends_at: null,
      location: null,
      note: null,
    });
    return;
  }
  await repositories.events.update(event.id, { recurrence_until: addDays(occurrenceDate, -1) });
  await repositories.events.removeExceptions(event.id, occurrenceDate);
}
