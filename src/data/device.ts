import { AppearanceSettings, DayNumberWeight } from '@/data/types';

// Dados só deste aparelho (não vão para o banco na Fase 3): o snapshot que o widget
// Android lê e a configuração de cada widget colocado na tela inicial.

export type WidgetPeriod = 'week1' | 'week2' | 'week3' | 'month' | 'month2';
export type WidgetDetail = 'auto' | 'titles' | 'dots' | 'none';

export type WidgetConfig = {
  period: WidgetPeriod;
  start: 'week' | 'today';
  two_month_layout: 'stacked' | 'side';
  detail: WidgetDetail;
  // null = as agendas visíveis no app.
  calendar_ids: string[] | null;
  appearance: 'app' | 'custom';
  background_color: string;
  background_opacity: number;
  accent_color: string;
  day_number_weight: DayNumberWeight;
  show_header: boolean;
  holidays: 'app' | 'hide';
};

export type SnapshotItem = {
  title: string;
  color: string;
  calendar_id: string;
  start: string;
  end: string;
  time: string | null;
  holiday: boolean;
};

export type WidgetSnapshot = {
  generated_at: string;
  start: string;
  end: string;
  theme: {
    background: string;
    surface: string;
    border: string;
    text: string;
    text_muted: string;
    primary: string;
    on_primary: string;
    heading_font: string;
    body_font: string;
    day_number_weight: DayNumberWeight;
    week_starts_on: 0 | 1;
    time_format: AppearanceSettings['time_format'];
    show_holidays: boolean;
  };
  calendars: { id: string; nome: string; cor: string; visible: boolean }[];
  items: SnapshotItem[];
};

export interface DeviceRepository {
  getSnapshot(): Promise<WidgetSnapshot | null>;
  saveSnapshot(snapshot: WidgetSnapshot): Promise<void>;
  getWidgetConfig(widgetId: number): Promise<WidgetConfig | null>;
  saveWidgetConfig(widgetId: number, config: WidgetConfig): Promise<void>;
  removeWidgetConfig(widgetId: number): Promise<void>;
  // Período escolhido no app antes de fixar: o Android não devolve o id do widget novo.
  savePendingWidgetPeriod(period: WidgetPeriod): Promise<void>;
  takePendingWidgetPeriod(now: Date): Promise<WidgetPeriod | null>;
}
