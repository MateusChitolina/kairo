// Igual ao "name" do widget no plugin em app.json.
import { WidgetConfig, WidgetPeriod } from '@/data/device';

export const WIDGET_NAME = 'Calendar';

export const DEFAULT_WIDGET_CONFIG: WidgetConfig = {
  period: 'week2',
  start: 'week',
  two_month_layout: 'stacked',
  detail: 'auto',
  calendar_ids: null,
  appearance: 'app',
  background_color: '#121214',
  background_opacity: 1,
  accent_color: '#D4AF7A',
  day_number_weight: 700,
  show_header: true,
  holidays: 'app',
};

export const PERIOD_LABELS: Record<WidgetPeriod, string> = {
  week1: '1 semana',
  week2: '2 semanas',
  week3: '3 semanas',
  month: 'Mês',
  month2: '2 meses',
};
