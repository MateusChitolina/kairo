import { Option } from '@/components/option-picker';

export const TIMED_REMINDERS: Option<number>[] = [
  { value: 0, label: 'Na hora' },
  { value: 5, label: '5 min antes' },
  { value: 10, label: '10 min antes' },
  { value: 30, label: '30 min antes' },
  { value: 60, label: '1 h antes' },
  { value: 120, label: '2 h antes' },
  { value: 1440, label: '1 dia antes' },
  { value: 2880, label: '2 dias antes' },
];

// Dia inteiro: relativo à meia-noite do dia (negativo = no próprio dia).
export const ALL_DAY_REMINDERS: Option<number>[] = [
  { value: -540, label: 'No dia às 9h' },
  { value: 900, label: '1 dia antes às 9h' },
  { value: 2340, label: '2 dias antes às 9h' },
  { value: 9540, label: '1 semana antes às 9h' },
];

export function reminderLabel(minutes: number, allDay: boolean): string {
  const options = allDay ? ALL_DAY_REMINDERS : TIMED_REMINDERS;
  const found = options.find((option) => option.value === minutes);
  if (found) return found.label;
  if (minutes % 1440 === 0) return `${minutes / 1440} dias antes`;
  if (minutes % 60 === 0) return `${minutes / 60} h antes`;
  return `${minutes} min antes`;
}

export function reminderOptions(allDay: boolean, current: number[]): Option<number>[] {
  const base = allDay ? ALL_DAY_REMINDERS : TIMED_REMINDERS;
  const extra = current
    .filter((minutes) => !base.some((option) => option.value === minutes))
    .map((minutes) => ({ value: minutes, label: reminderLabel(minutes, allDay) }));
  return [...base, ...extra];
}
