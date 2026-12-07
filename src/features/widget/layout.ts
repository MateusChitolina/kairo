import { SnapshotItem, WidgetConfig, WidgetSnapshot } from '@/data/device';
import { chunkWeeks, rangeTitle } from '@/features/navigation/period';
import {
  addDays,
  addMonthsClamped,
  dateKeyParts,
  firstOfMonth,
  monthGrid,
  monthLabel,
  startOfWeek,
  weekDays,
} from '@/utils/date';

export type WidgetBlock = { title: string; weeks: string[][]; month: number | null };
export type WidgetDetailLevel = { level: 'titles' | 'dots' | 'none'; lanes: number };

// Medidas do desenho do widget em dp.
export const WIDGET_METRICS = {
  header: 30,
  blockTitle: 18,
  weekdays: 16,
  number: 18,
  lane: 15,
  minDots: 26,
  padding: 8,
};

const WEEKS: Record<'week1' | 'week2' | 'week3', number> = { week1: 1, week2: 2, week3: 3 };

// Mês sem as semanas que ficam inteiras no mês seguinte.
function monthWeeks(year: number, month: number, weekStartsOn: 0 | 1): string[][] {
  return chunkWeeks(monthGrid(year, month, weekStartsOn)).filter(
    (week, index) => index === 0 || dateKeyParts(week[0]).month === month,
  );
}

export function widgetBlocks(
  config: WidgetConfig,
  today: string,
  weekStartsOn: 0 | 1,
): WidgetBlock[] {
  if (config.period === 'month' || config.period === 'month2') {
    const { year, month } = dateKeyParts(today);
    const months = [firstOfMonth(year, month)];
    if (config.period === 'month2') months.push(addMonthsClamped(months[0], 1));
    return months.map((first) => {
      const parts = dateKeyParts(first);
      return {
        title: monthLabel(parts.year, parts.month),
        weeks: monthWeeks(parts.year, parts.month, weekStartsOn),
        month: parts.month,
      };
    });
  }
  const start = config.start === 'today' ? today : startOfWeek(today, weekStartsOn);
  const days = weekDays(start, WEEKS[config.period] * 7);
  return [
    { title: rangeTitle(days[0], days[days.length - 1]), weeks: chunkWeeks(days), month: null },
  ];
}

function cellHeight(
  config: WidgetConfig,
  blocks: WidgetBlock[],
  height: number,
  sideBySide: boolean,
): number {
  const m = WIDGET_METRICS;
  const rows = sideBySide
    ? Math.max(...blocks.map((block) => block.weeks.length))
    : blocks.reduce((sum, block) => sum + block.weeks.length, 0);
  const perBlock = config.period === 'month2' ? m.blockTitle + m.weekdays : m.weekdays;
  const fixed =
    m.padding * 2 +
    (config.show_header ? m.header : 0) +
    (sideBySide ? perBlock : perBlock * blocks.length);
  return (height - fixed) / rows;
}

// Dois meses empilhados num widget baixo cortam os números: aí ficam lado a lado.
export function isSideBySide(
  config: WidgetConfig,
  blocks: WidgetBlock[],
  size: { width: number; height: number },
): boolean {
  if (config.period !== 'month2') return false;
  if (config.two_month_layout === 'side') return true;
  return cellHeight(config, blocks, size.height, false) < WIDGET_METRICS.number;
}

export function detailFor(
  config: WidgetConfig,
  blocks: WidgetBlock[],
  size: { width: number; height: number },
): WidgetDetailLevel {
  const m = WIDGET_METRICS;
  const cell = cellHeight(config, blocks, size.height, isSideBySide(config, blocks, size));
  const lanes = Math.floor((cell - m.number) / m.lane);
  const dots =
    cell >= m.minDots ? { level: 'dots' as const, lanes: 0 } : { level: 'none' as const, lanes: 0 };

  if (config.detail === 'none') return { level: 'none', lanes: 0 };
  if (config.detail === 'dots') return dots;
  if (config.detail === 'titles') return lanes >= 1 ? { level: 'titles', lanes } : dots;
  if (config.period === 'month2') return dots;
  return lanes >= 1 ? { level: 'titles', lanes } : dots;
}

export function shownCalendarIds(config: WidgetConfig, snapshot: WidgetSnapshot): Set<string> {
  if (config.calendar_ids) return new Set(config.calendar_ids);
  return new Set(
    snapshot.calendars.filter((calendar) => calendar.visible).map((calendar) => calendar.id),
  );
}

export function itemsOnDay(
  snapshot: WidgetSnapshot,
  config: WidgetConfig,
  calendarIds: Set<string>,
  day: string,
): SnapshotItem[] {
  const showHolidays = config.holidays === 'app' && snapshot.theme.show_holidays;
  return snapshot.items
    .filter((item) => item.start <= day && item.end >= day)
    .filter((item) => (item.holiday ? showHolidays : calendarIds.has(item.calendar_id)))
    .sort((a, b) => {
      const aBlock = a.time === null || a.end > a.start;
      const bBlock = b.time === null || b.end > b.start;
      if (aBlock !== bBlock) return aBlock ? -1 : 1;
      return (a.time ?? '').localeCompare(b.time ?? '') || a.title.localeCompare(b.title, 'pt-BR');
    });
}

export function isStale(snapshot: WidgetSnapshot, today: string): boolean {
  return today < snapshot.start || addDays(today, 40) > snapshot.end;
}
