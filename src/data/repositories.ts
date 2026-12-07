import {
  AppearanceSettings,
  BackupData,
  Calendar,
  CalendarEvent,
  CalendarPatch,
  EventException,
  EventInput,
  EventPatch,
  EventReminder,
  ExceptionInput,
  NewCalendar,
} from '@/data/types';

// Contratos da camada de dados. Hoje a implementação é local (AsyncStorage); na
// Fase 3 o Supabase implementa os mesmos contratos e nenhuma tela muda. Por isso
// tudo é assíncrono e eventos são lidos por período, como serão no banco.

export interface CalendarsRepository {
  list(): Promise<Calendar[]>;
  create(input: NewCalendar): Promise<Calendar>;
  update(id: string, patch: CalendarPatch): Promise<Calendar>;
  remove(id: string): Promise<void>;
}

export interface EventsRepository {
  // Compromissos que podem ter ocorrência entre start e end (datas inclusivas):
  // os avulsos que tocam o intervalo e os repetidos que começaram antes do fim.
  listInRange(start: string, end: string): Promise<CalendarEvent[]>;
  get(id: string): Promise<CalendarEvent | null>;
  findByImportUid(importUid: string): Promise<CalendarEvent | null>;
  listByCalendar(calendarId: string): Promise<CalendarEvent[]>;
  create(input: EventInput): Promise<CalendarEvent>;
  createMany(inputs: EventInput[]): Promise<CalendarEvent[]>;
  update(id: string, patch: EventPatch): Promise<CalendarEvent>;
  remove(id: string): Promise<void>;
  removeMany(ids: string[]): Promise<void>;
  listExceptions(eventIds: string[]): Promise<EventException[]>;
  upsertException(input: ExceptionInput): Promise<EventException>;
  removeExceptions(eventId: string, fromDate?: string): Promise<void>;
}

export interface RemindersRepository {
  listForEvents(eventIds: string[]): Promise<EventReminder[]>;
  set(eventId: string, minutesBefore: number[]): Promise<void>;
}

export interface AppearanceRepository {
  get(): Promise<AppearanceSettings | null>;
  save(settings: AppearanceSettings): Promise<AppearanceSettings>;
}

export interface BackupRepository {
  exportAll(): Promise<BackupData>;
  replaceAll(data: BackupData): Promise<void>;
}

export type Repositories = {
  calendars: CalendarsRepository;
  events: EventsRepository;
  reminders: RemindersRepository;
  appearance: AppearanceRepository;
  backup: BackupRepository;
};
