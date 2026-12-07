import { CalendarEvent, EventException } from '@/data/types';

export function makeEvent(overrides: Partial<CalendarEvent> = {}): CalendarEvent {
  return {
    id: 'event-1',
    calendar_id: 'cal-1',
    title: 'Compromisso',
    cor: null,
    all_day: true,
    start_date: '2026-12-08',
    end_date: '2026-12-08',
    starts_at: null,
    ends_at: null,
    location: null,
    note: null,
    recurrence_freq: null,
    recurrence_interval: 1,
    recurrence_until: null,
    import_uid: null,
    created_at: '2026-12-01T00:00:00.000Z',
    updated_at: '2026-12-01T00:00:00.000Z',
    ...overrides,
  };
}

export function makeTimedEvent(
  startLocal: string,
  endLocal: string,
  overrides: Partial<CalendarEvent> = {},
): CalendarEvent {
  return makeEvent({
    all_day: false,
    start_date: null,
    end_date: null,
    starts_at: new Date(startLocal).toISOString(),
    ends_at: new Date(endLocal).toISOString(),
    ...overrides,
  });
}

export function makeException(overrides: Partial<EventException>): EventException {
  return {
    id: 'exc-1',
    event_id: 'event-1',
    occurrence_date: '2026-12-08',
    kind: 'skipped',
    title: null,
    cor: null,
    start_date: null,
    end_date: null,
    starts_at: null,
    ends_at: null,
    location: null,
    note: null,
    created_at: '2026-12-01T00:00:00.000Z',
    updated_at: '2026-12-01T00:00:00.000Z',
    ...overrides,
  };
}
