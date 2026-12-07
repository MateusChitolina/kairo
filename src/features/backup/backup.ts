import { SCHEMA_VERSION } from '@/data/local/database';
import {
  AppearanceSettings,
  BackupData,
  Calendar,
  CalendarEvent,
  EventException,
  EventReminder,
} from '@/data/types';
import { DEFAULT_APPEARANCE } from '@/features/appearance/defaults';

export const BACKUP_APP = 'kairo';

export type BackupFile = {
  app: typeof BACKUP_APP;
  schema_version: number;
  exported_at: string;
  data: BackupData;
};

export class BackupError extends Error {}

export function serializeBackup(data: BackupData, now = new Date()): string {
  const file: BackupFile = {
    app: BACKUP_APP,
    schema_version: SCHEMA_VERSION,
    exported_at: now.toISOString(),
    data,
  };
  return JSON.stringify(file, null, 2);
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function list<T>(
  value: unknown,
  valid: (item: Record<string, unknown>) => boolean,
  name: string,
): T[] {
  if (!Array.isArray(value)) throw new BackupError(`Backup sem a lista de ${name}.`);
  if (!value.every((item) => isObject(item) && valid(item))) {
    throw new BackupError(`Backup com ${name} inválidos.`);
  }
  return value as T[];
}

const hasId = (item: Record<string, unknown>) => typeof item.id === 'string';

export function parseBackup(text: string): BackupData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new BackupError('O arquivo não é um backup do Kairo.');
  }
  if (!isObject(parsed) || parsed.app !== BACKUP_APP || !isObject(parsed.data)) {
    throw new BackupError('O arquivo não é um backup do Kairo.');
  }
  if (typeof parsed.schema_version !== 'number' || parsed.schema_version > SCHEMA_VERSION) {
    throw new BackupError('Este backup é de uma versão mais nova do app. Atualize o Kairo.');
  }
  const data = parsed.data;
  const calendars = list<Calendar>(
    data.calendars,
    (item) => hasId(item) && typeof item.nome === 'string' && typeof item.cor === 'string',
    'agendas',
  );
  const calendarIds = new Set(calendars.map((calendar) => calendar.id));
  const events = list<CalendarEvent>(
    data.events,
    (item) =>
      hasId(item) &&
      typeof item.title === 'string' &&
      typeof item.calendar_id === 'string' &&
      calendarIds.has(item.calendar_id) &&
      (item.all_day ? typeof item.start_date === 'string' : typeof item.starts_at === 'string'),
    'compromissos',
  );
  const eventIds = new Set(events.map((event) => event.id));
  const exceptions = list<EventException>(
    data.event_exceptions,
    (item) =>
      hasId(item) && typeof item.event_id === 'string' && typeof item.occurrence_date === 'string',
    'exceções',
  ).filter((item) => eventIds.has(item.event_id));
  const reminders = list<EventReminder>(
    data.event_reminders,
    (item) => typeof item.event_id === 'string' && typeof item.minutes_before === 'number',
    'lembretes',
  ).filter((item) => eventIds.has(item.event_id));
  if (calendars.length === 0) throw new BackupError('O backup não tem nenhuma agenda.');
  if (!calendars.some((calendar) => calendar.is_default))
    calendars[0] = { ...calendars[0], is_default: true };
  const appearance = isObject(data.appearance)
    ? ({ ...DEFAULT_APPEARANCE, ...data.appearance } as AppearanceSettings)
    : null;
  return {
    calendars,
    events,
    event_exceptions: exceptions,
    event_reminders: reminders,
    appearance,
  };
}

function mergeById<T extends { id: string; updated_at: string }>(current: T[], incoming: T[]): T[] {
  const byId = new Map(current.map((item) => [item.id, item]));
  for (const item of incoming) {
    const existing = byId.get(item.id);
    if (!existing || item.updated_at > existing.updated_at) byId.set(item.id, item);
  }
  return [...byId.values()];
}

// Juntar: o mais recente de cada registro vence; a agenda padrão continua a deste aparelho.
export function mergeBackups(current: BackupData, incoming: BackupData): BackupData {
  const currentDefault = current.calendars.find((calendar) => calendar.is_default);
  const calendars = mergeById(current.calendars, incoming.calendars).map((calendar) => ({
    ...calendar,
    is_default: currentDefault ? calendar.id === currentDefault.id : calendar.is_default,
  }));
  const events = mergeById(current.events, incoming.events);
  const winners = new Set(
    incoming.events
      .filter((event) => events.find((item) => item.id === event.id) === event)
      .map((event) => event.id),
  );
  const event_exceptions = mergeById(current.event_exceptions, incoming.event_exceptions);
  const event_reminders = [
    ...current.event_reminders.filter((item) => !winners.has(item.event_id)),
    ...incoming.event_reminders.filter((item) => winners.has(item.event_id)),
  ];
  const appearance =
    incoming.appearance &&
    (!current.appearance || incoming.appearance.updated_at > current.appearance.updated_at)
      ? incoming.appearance
      : current.appearance;
  return { calendars, events, event_exceptions, event_reminders, appearance };
}
