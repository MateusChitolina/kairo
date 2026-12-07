import type { WidgetInfo } from 'react-native-android-widget';

import { device } from '@/data';
import { WidgetSnapshot } from '@/data/device';
import { CalendarWidget } from '@/features/widget/CalendarWidget';
import { DEFAULT_WIDGET_CONFIG } from '@/features/widget/config';

export async function renderCalendarWidget(info: WidgetInfo, snapshot: WidgetSnapshot | null) {
  const config = (await device.getWidgetConfig(info.widgetId)) ?? DEFAULT_WIDGET_CONFIG;
  return (
    <CalendarWidget snapshot={snapshot} config={config} width={info.width} height={info.height} />
  );
}
