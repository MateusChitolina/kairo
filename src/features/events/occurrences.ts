import { repositories } from '@/data';
import { AppearanceSettings, Calendar, CalendarEvent, EventException } from '@/data/types';
import { expandEvent, Occurrence } from '@/features/events/expand';
import { holidaysInRange } from '@/features/holidays/brazil';

export const HOLIDAY_CALENDAR_ID = 'holidays';

export type DisplayOccurrence = Occurrence & { color: string; calendarName: string };

function holidayEvent(date: string, name: string): CalendarEvent {
  return {
    id: `holiday:${date}:${name}`,
    calendar_id: HOLIDAY_CALENDAR_ID,
    title: name,
    cor: null,
    all_day: true,
    start_date: date,
    end_date: date,
    starts_at: null,
    ends_at: null,
    location: null,
    note: null,
    recurrence_freq: null,
    recurrence_interval: 1,
    recurrence_until: null,
    import_uid: null,
    created_at: '',
    updated_at: '',
  };
}

export function holidayOccurrences(start: string, end: string, color: string): DisplayOccurrence[] {
  return holidaysInRange(start, end).map((holiday) => {
    const event = holidayEvent(holiday.date, holiday.name);
    const [occurrence] = expandEvent(event, [], start, end);
    return { ...occurrence, isHoliday: true, color, calendarName: 'Feriados no Brasil' };
  });
}

export function decorate(
  occurrences: Occurrence[],
  calendars: Map<string, Calendar>,
): DisplayOccurrence[] {
  return occurrences.map((occurrence) => {
    const calendar = calendars.get(occurrence.event.calendar_id);
    return {
      ...occurrence,
      color: occurrence.cor ?? calendar?.cor ?? '#7986CB',
      calendarName: calendar?.nome ?? '',
    };
  });
}

// Ocorrências do período, já com repetições, exceções, cores e feriados. Só das
// agendas visíveis, a não ser que onlyCalendarIds diga outra coisa.
export async function loadOccurrences(
  start: string,
  end: string,
  settings: Pick<AppearanceSettings, 'show_holidays' | 'holiday_color'>,
  options: { includeHidden?: boolean } = {},
): Promise<DisplayOccurrence[]> {
  const [events, calendars] = await Promise.all([
    repositories.events.listInRange(start, end),
    repositories.calendars.list(),
  ]);
  const shown = new Map(
    calendars
      .filter((calendar) => options.includeHidden || calendar.visible)
      .map((calendar) => [calendar.id, calendar]),
  );
  const relevant = events.filter((event) => shown.has(event.calendar_id));
  const exceptions = await repositories.events.listExceptions(
    relevant.filter((event) => event.recurrence_freq).map((event) => event.id),
  );
  const byEvent = new Map<string, EventException[]>();
  for (const exception of exceptions) {
    byEvent.set(exception.event_id, [...(byEvent.get(exception.event_id) ?? []), exception]);
  }
  const expanded = relevant.flatMap((event) =>
    expandEvent(event, byEvent.get(event.id) ?? [], start, end),
  );
  const result = decorate(expanded, shown);
  if (settings.show_holidays) {
    result.push(...holidayOccurrences(start, end, settings.holiday_color));
  }
  return result;
}
