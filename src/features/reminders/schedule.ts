import { Occurrence } from '@/features/events/expand';
import { formatTime, fromDateKey, TimeFormat, toDateKey } from '@/utils/date';

export const REMINDER_HORIZON_DAYS = 30;
// O Android aceita centenas de alarmes, mas não há por que passar disso em 30 dias.
export const MAX_REMINDERS = 200;

export type PlannedReminder = {
  at: Date;
  title: string;
  body: string;
  date: string;
};

function describe(occurrence: Occurrence, at: Date, timeFormat: TimeFormat): string {
  const day = occurrence.startDate;
  const sameDay = toDateKey(at) === day;
  const [, month, dayNumber] = day.split('-');
  const when = sameDay ? 'Hoje' : `${dayNumber}/${month}`;
  const time =
    occurrence.allDay || !occurrence.startsAt
      ? 'dia inteiro'
      : `às ${formatTime(occurrence.startsAt, timeFormat)}`;
  return [`${when}, ${time}`, occurrence.location].filter(Boolean).join(' · ');
}

// Horário de cada lembrete. Dia inteiro conta a partir da meia-noite local do dia
// (minutos negativos caem dentro do próprio dia).
export function planReminders(
  occurrences: Occurrence[],
  remindersByEvent: Map<string, number[]>,
  now: Date,
  timeFormat: TimeFormat,
): PlannedReminder[] {
  const limit = now.getTime() + REMINDER_HORIZON_DAYS * 24 * 60 * 60 * 1000;
  const planned: PlannedReminder[] = [];
  for (const occurrence of occurrences) {
    const minutesList = remindersByEvent.get(occurrence.event.id) ?? [];
    const base = occurrence.allDay ? fromDateKey(occurrence.startDate) : occurrence.startsAt;
    if (!base) continue;
    for (const minutes of minutesList) {
      const at = new Date(base.getTime() - minutes * 60 * 1000);
      if (at.getTime() <= now.getTime() || at.getTime() > limit) continue;
      planned.push({
        at,
        title: occurrence.title,
        body: describe(occurrence, at, timeFormat),
        date: occurrence.startDate,
      });
    }
  }
  return planned.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX_REMINDERS);
}
