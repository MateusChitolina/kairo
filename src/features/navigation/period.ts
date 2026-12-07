import { ViewMode } from '@/features/navigation/SelectedDateProvider';
import {
  addDays,
  dateKeyParts,
  MONTH_NAMES,
  monthGrid,
  monthLabel,
  startOfWeek,
  WeekStart,
  weekDays,
} from '@/utils/date';

export function chunkWeeks(days: string[]): string[][] {
  const weeks: string[][] = [];
  for (let index = 0; index < days.length; index += 7) weeks.push(days.slice(index, index + 7));
  return weeks;
}

export function periodWeeks(
  mode: ViewMode,
  selectedDate: string,
  weekStart: WeekStart,
): string[][] {
  if (mode === 'month') {
    const { year, month } = dateKeyParts(selectedDate);
    return chunkWeeks(monthGrid(year, month, weekStart));
  }
  const start = startOfWeek(selectedDate, weekStart);
  return [weekDays(start), weekDays(addDays(start, 7))];
}

function shortMonth(month: number): string {
  return MONTH_NAMES[month - 1].slice(0, 3).toLowerCase();
}

// "Dezembro de 2026", "6 – 19 de dez. de 2026", "29 de nov. – 12 de dez. de 2026".
export function periodTitle(mode: ViewMode, selectedDate: string, weekStart: WeekStart): string {
  const { year, month } = dateKeyParts(selectedDate);
  if (mode === 'month') return monthLabel(year, month);
  if (mode === 'agenda')
    return `A partir de ${dateKeyParts(selectedDate).day} de ${MONTH_NAMES[month - 1].toLowerCase()}`;
  const weeks = periodWeeks(mode, selectedDate, weekStart);
  return rangeTitle(weeks[0][0], weeks[1][6]);
}

export function rangeTitle(firstDay: string, lastDay: string): string {
  const first = dateKeyParts(firstDay);
  const last = dateKeyParts(lastDay);
  if (first.year !== last.year) {
    return `${first.day} de ${shortMonth(first.month)}. de ${first.year} – ${last.day} de ${shortMonth(last.month)}. de ${last.year}`;
  }
  if (first.month !== last.month) {
    return `${first.day} de ${shortMonth(first.month)}. – ${last.day} de ${shortMonth(last.month)}. de ${last.year}`;
  }
  return `${first.day} – ${last.day} de ${shortMonth(last.month)}. de ${last.year}`;
}
