import { addDays, makeDateKey } from '@/utils/date';

export type Holiday = { date: string; name: string };

// Domingo de Páscoa pelo algoritmo de Meeus/Jones/Butcher (calendário gregoriano).
export function easterSunday(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return makeDateKey(year, month, day);
}

const FIXED: [number, number, string][] = [
  [1, 1, 'Ano Novo'],
  [4, 21, 'Tiradentes'],
  [5, 1, 'Dia do Trabalho'],
  [9, 7, 'Independência do Brasil'],
  [10, 12, 'Nossa Senhora Aparecida'],
  [11, 2, 'Finados'],
  [11, 15, 'Proclamação da República'],
  [11, 20, 'Dia da Consciência Negra'],
  [12, 24, 'Véspera de Natal'],
  [12, 25, 'Natal'],
  [12, 31, 'Véspera de Ano Novo'],
];

export function brazilianHolidays(year: number): Holiday[] {
  const easter = easterSunday(year);
  const movable: Holiday[] = [
    { date: addDays(easter, -48), name: 'Carnaval' },
    { date: addDays(easter, -47), name: 'Carnaval' },
    { date: addDays(easter, -2), name: 'Sexta-feira Santa' },
    { date: easter, name: 'Páscoa' },
    { date: addDays(easter, 60), name: 'Corpus Christi' },
  ];
  const fixed = FIXED.map(([month, day, name]) => ({ date: makeDateKey(year, month, day), name }));
  return [...fixed, ...movable].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export function holidaysInRange(start: string, end: string): Holiday[] {
  const firstYear = Number(start.slice(0, 4));
  const lastYear = Number(end.slice(0, 4));
  const result: Holiday[] = [];
  for (let year = firstYear; year <= lastYear; year++) {
    result.push(
      ...brazilianHolidays(year).filter((holiday) => holiday.date >= start && holiday.date <= end),
    );
  }
  return result;
}
