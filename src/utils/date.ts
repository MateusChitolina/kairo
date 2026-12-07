// Datas de calendário são chaves 'AAAA-MM-DD' no fuso do aparelho. Nunca usar
// new Date('AAAA-MM-DD') para ler uma chave: isso interpreta como meia-noite UTC e,
// no Brasil, cai no dia anterior.

export const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const WEEKDAY_NAMES = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
];

const WEEKDAY_SHORT = ['DOM.', 'SEG.', 'TER.', 'QUA.', 'QUI.', 'SEX.', 'SÁB.'];
const WEEKDAY_LETTER = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export type WeekStart = 0 | 1;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function dateKeyParts(key: string): { year: number; month: number; day: number } {
  const [year, month, day] = key.split('-').map(Number);
  return { year, month, day };
}

export function fromDateKey(key: string): Date {
  const { year, month, day } = dateKeyParts(key);
  return new Date(year, month - 1, day);
}

export function makeDateKey(year: number, month: number, day: number): string {
  return toDateKey(new Date(year, month - 1, day));
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function addDays(key: string, days: number): string {
  const { year, month, day } = dateKeyParts(key);
  return toDateKey(new Date(year, month - 1, day + days));
}

// Diferença em dias inteiros, imune a horário de verão por usar UTC.
export function daysBetween(from: string, to: string): number {
  const a = dateKeyParts(from);
  const b = dateKeyParts(to);
  return Math.round(
    (Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / 86_400_000,
  );
}

export function lastDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

// Soma meses mantendo o dia; quando o mês não tem o dia (31 em abril, 29/2 fora do
// bissexto), usa o último dia do mês.
export function addMonthsClamped(key: string, months: number, preferredDay?: number): string {
  const { year, month, day } = dateKeyParts(key);
  const target = new Date(year, month - 1 + months, 1);
  const targetYear = target.getFullYear();
  const targetMonth = target.getMonth() + 1;
  const wanted = preferredDay ?? day;
  return makeDateKey(
    targetYear,
    targetMonth,
    Math.min(wanted, lastDayOfMonth(targetYear, targetMonth)),
  );
}

export function monthsBetween(from: string, to: string): number {
  const a = dateKeyParts(from);
  const b = dateKeyParts(to);
  return (b.year - a.year) * 12 + (b.month - a.month);
}

export function weekday(key: string): number {
  return fromDateKey(key).getDay();
}

export function startOfWeek(key: string, weekStartsOn: WeekStart): string {
  const offset = (weekday(key) - weekStartsOn + 7) % 7;
  return addDays(key, -offset);
}

export function monthKey(key: string): string {
  return key.slice(0, 7);
}

export function firstOfMonth(year: number, month: number): string {
  return makeDateKey(year, month, 1);
}

// Sempre 6 semanas, como no Google Agenda: a grade não muda de altura entre meses.
export function monthGrid(year: number, month: number, weekStartsOn: WeekStart): string[] {
  const start = startOfWeek(firstOfMonth(year, month), weekStartsOn);
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

export function weekDays(start: string, count = 7): string[] {
  return Array.from({ length: count }, (_, index) => addDays(start, index));
}

export function weekdayHeaders(weekStartsOn: WeekStart, style: 'short' | 'letter'): string[] {
  const names = style === 'short' ? WEEKDAY_SHORT : WEEKDAY_LETTER;
  return Array.from({ length: 7 }, (_, index) => names[(index + weekStartsOn) % 7]);
}

export function monthLabel(year: number, month: number): string {
  return `${MONTH_NAMES[month - 1]} de ${year}`;
}

export function monthShort(month: number): string {
  return MONTH_NAMES[month - 1].slice(0, 3).toLowerCase();
}

export function longDayLabel(key: string): string {
  const { month, day } = dateKeyParts(key);
  return `${WEEKDAY_NAMES[weekday(key)]}, ${day} de ${MONTH_NAMES[month - 1].toLowerCase()}`;
}

export function weekdayName(key: string): string {
  return WEEKDAY_NAMES[weekday(key)];
}

export function formatDateBR(key: string): string {
  const { year, month, day } = dateKeyParts(key);
  return `${pad(day)}/${pad(month)}/${year}`;
}

export function compareKeys(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function maxKey(a: string, b: string): string {
  return a > b ? a : b;
}

export function minKey(a: string, b: string): string {
  return a < b ? a : b;
}

export type TimeFormat = '24h' | '12h';

export function formatTime(date: Date, format: TimeFormat): string {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  if (format === '24h') return `${pad(hours)}:${pad(minutes)}`;
  const suffix = hours < 12 ? 'am' : 'pm';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return minutes === 0 ? `${hour12}${suffix}` : `${hour12}:${pad(minutes)}${suffix}`;
}

// 'HH:mm' no fuso do aparelho.
export function timeOfDay(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function combineDateAndTime(key: string, time: string): Date {
  const { year, month, day } = dateKeyParts(key);
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes);
}

export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}
