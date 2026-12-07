import { describe, expect, it } from 'vitest';

import {
  addDays,
  addMonthsClamped,
  daysBetween,
  formatTime,
  longDayLabel,
  monthGrid,
  monthLabel,
  startOfWeek,
  toDateKey,
  weekdayHeaders,
} from '@/utils/date';

describe('datas', () => {
  it('soma dias atravessando mês e ano', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });

  it('conta dias entre datas', () => {
    expect(daysBetween('2026-12-01', '2027-01-01')).toBe(31);
    expect(daysBetween('2027-01-01', '2026-12-31')).toBe(-1);
  });

  it('ajusta o dia ao fim do mês ao somar meses', () => {
    expect(addMonthsClamped('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonthsClamped('2028-01-31', 1)).toBe('2028-02-29');
    expect(addMonthsClamped('2026-11-30', 2)).toBe('2027-01-30');
  });

  it('monta a grade de 6 semanas começando no domingo', () => {
    const grid = monthGrid(2026, 12, 0);
    expect(grid).toHaveLength(42);
    expect(grid[0]).toBe('2026-11-29');
    expect(grid[2]).toBe('2026-12-01');
    expect(grid[41]).toBe('2027-01-09');
  });

  it('monta a grade começando na segunda', () => {
    expect(monthGrid(2026, 12, 1)[0]).toBe('2026-11-30');
    expect(startOfWeek('2026-12-06', 1)).toBe('2026-11-30');
    expect(startOfWeek('2026-12-06', 0)).toBe('2026-12-06');
  });

  it('formata rótulos em português', () => {
    expect(monthLabel(2026, 12)).toBe('Dezembro de 2026');
    expect(longDayLabel('2026-12-05')).toBe('sábado, 5 de dezembro');
    expect(weekdayHeaders(1, 'short')[0]).toBe('SEG.');
  });

  it('formata horário em 24h e 12h', () => {
    const evening = new Date(2026, 11, 1, 19, 36);
    expect(formatTime(evening, '24h')).toBe('19:36');
    expect(formatTime(evening, '12h')).toBe('7:36pm');
    expect(formatTime(new Date(2026, 11, 1, 0, 0), '12h')).toBe('12am');
  });

  it('usa o dia local, não o UTC', () => {
    expect(toDateKey(new Date(2026, 11, 1, 23, 30))).toBe('2026-12-01');
  });
});
