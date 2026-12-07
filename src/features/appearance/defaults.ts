import { AppearanceSettings } from '@/data/types';

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  background_color: '#121214',
  accent_color: '#D4AF7A',
  holiday_color: '#0B8043',
  text_mode: 'auto',
  heading_font: 'playfair-display',
  body_font: 'dm-sans',
  day_number_weight: 700,
  text_scale: 'md',
  week_starts_on: 0,
  time_format: '24h',
  show_holidays: true,
  default_reminders: [30],
  default_all_day_reminders: [900],
  updated_at: '1970-01-01T00:00:00.000Z',
};

export const DEFAULT_CALENDARS = [
  { nome: 'Pessoal', cor: '#7986CB' },
  { nome: 'Aniversários', cor: '#33B679' },
  { nome: 'Tarefas', cor: '#039BE5' },
];
