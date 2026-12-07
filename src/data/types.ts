// Registros com os mesmos nomes de campo das tabelas planejadas para o Supabase
// (PLANNING.md, Fase 3). Usar `type`, não `interface`: o cliente do Supabase checa
// `Row extends Record<string, unknown>`, o que falha para interface.

export type Calendar = {
  id: string;
  nome: string;
  cor: string;
  visible: boolean;
  is_default: boolean;
  position: number;
  created_at: string;
  updated_at: string;
};

export type RecurrenceFreq = 'daily' | 'weekly' | 'monthly' | 'yearly';

// Dia inteiro: start_date/end_date ('AAAA-MM-DD', fim inclusivo) e horários nulos.
// Com horário: starts_at/ends_at (ISO) e datas nulas.
export type CalendarEvent = {
  id: string;
  calendar_id: string;
  title: string;
  cor: string | null;
  all_day: boolean;
  start_date: string | null;
  end_date: string | null;
  starts_at: string | null;
  ends_at: string | null;
  location: string | null;
  note: string | null;
  recurrence_freq: RecurrenceFreq | null;
  recurrence_interval: number;
  recurrence_until: string | null;
  import_uid: string | null;
  created_at: string;
  updated_at: string;
};

// Uma ocorrência de compromisso repetido que foi pulada ou alterada. occurrence_date
// é a data original da ocorrência na série.
export type EventException = {
  id: string;
  event_id: string;
  occurrence_date: string;
  kind: 'skipped' | 'overridden';
  title: string | null;
  cor: string | null;
  start_date: string | null;
  end_date: string | null;
  starts_at: string | null;
  ends_at: string | null;
  location: string | null;
  note: string | null;
  created_at: string;
  updated_at: string;
};

// Minutos antes do início. Em compromisso de dia inteiro o início é a meia-noite do
// dia, então -540 é "no dia às 9h" e 900 é "1 dia antes às 9h".
export type EventReminder = {
  event_id: string;
  minutes_before: number;
  created_at: string;
};

export type TextMode = 'auto' | 'light' | 'dark';
export type TextScale = 'sm' | 'md' | 'lg';
export type DayNumberWeight = 400 | 500 | 700 | 800;

export type AppearanceSettings = {
  background_color: string;
  accent_color: string;
  holiday_color: string;
  text_mode: TextMode;
  heading_font: string;
  body_font: string;
  day_number_weight: DayNumberWeight;
  text_scale: TextScale;
  week_starts_on: 0 | 1;
  time_format: '24h' | '12h';
  show_holidays: boolean;
  default_reminders: number[];
  default_all_day_reminders: number[];
  updated_at: string;
};

export type NewCalendar = Pick<Calendar, 'nome' | 'cor'> & Partial<Pick<Calendar, 'visible'>>;
export type CalendarPatch = Partial<Pick<Calendar, 'nome' | 'cor' | 'visible' | 'position'>>;

export type EventInput = Omit<CalendarEvent, 'id' | 'created_at' | 'updated_at'> & {
  id?: string;
};
export type EventPatch = Partial<Omit<CalendarEvent, 'id' | 'created_at' | 'updated_at'>>;

export type ExceptionInput = Omit<EventException, 'id' | 'created_at' | 'updated_at'>;

export type BackupData = {
  calendars: Calendar[];
  events: CalendarEvent[];
  event_exceptions: EventException[];
  event_reminders: EventReminder[];
  appearance: AppearanceSettings | null;
};
