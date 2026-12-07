import { WidgetSnapshot } from '@/data/device';
import { AppearanceSettings, Calendar } from '@/data/types';
import { buildPalette } from '@/features/appearance/palette';
import { DisplayOccurrence } from '@/features/events/occurrences';
import {
  addDays,
  addMonthsClamped,
  dateKeyParts,
  firstOfMonth,
  startOfWeek,
  timeOfDay,
} from '@/utils/date';

// Da grade do mês atual até o fim do mês seguinte ao próximo (~100 dias): "2 meses"
// continua certo na virada do mês mesmo sem abrir o app.
export function snapshotRange(today: string, weekStartsOn: 0 | 1): { start: string; end: string } {
  const { year, month } = dateKeyParts(today);
  const first = firstOfMonth(year, month);
  const start = startOfWeek(first, weekStartsOn);
  const end = addDays(addMonthsClamped(first, 3), -1);
  return { start, end: addDays(end, 6) };
}

export function buildSnapshot(
  occurrences: DisplayOccurrence[],
  calendars: Calendar[],
  settings: AppearanceSettings,
  range: { start: string; end: string },
  now = new Date(),
): WidgetSnapshot {
  const palette = buildPalette(settings);
  return {
    generated_at: now.toISOString(),
    start: range.start,
    end: range.end,
    theme: {
      background: palette.background,
      surface: palette.surface,
      border: palette.border,
      text: palette.text,
      text_muted: palette.textMuted,
      primary: palette.primary,
      on_primary: palette.onPrimary,
      heading_font: settings.heading_font,
      body_font: settings.body_font,
      day_number_weight: settings.day_number_weight,
      week_starts_on: settings.week_starts_on,
      time_format: settings.time_format,
      show_holidays: settings.show_holidays,
    },
    calendars: calendars.map(({ id, nome, cor, visible }) => ({ id, nome, cor, visible })),
    items: occurrences.map((occurrence) => ({
      title: occurrence.title,
      color: occurrence.color,
      calendar_id: occurrence.event.calendar_id,
      start: occurrence.startDate,
      end: occurrence.endDate,
      time: !occurrence.allDay && occurrence.startsAt ? timeOfDay(occurrence.startsAt) : null,
      holiday: occurrence.isHoliday,
    })),
  };
}
