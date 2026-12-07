import {
  registerWidgetConfigurationScreen,
  registerWidgetTaskHandler,
  requestPinWidget,
  requestWidgetUpdate,
  WidgetTaskHandlerProps,
} from 'react-native-android-widget';

import { device } from '@/data';
import { WidgetPeriod } from '@/data/device';
import { DEFAULT_WIDGET_CONFIG, WIDGET_NAME } from '@/features/widget/config';
import { renderCalendarWidget } from '@/features/widget/render';
import { currentSnapshot, refreshSnapshot } from '@/features/widget/sync';
import { WidgetConfigScreen } from '@/features/widget/WidgetConfigScreen';

// Roda em segundo plano, sem a interface do app: lê o snapshot e desenha o widget.
async function widgetTaskHandler({
  widgetInfo,
  widgetAction,
  renderWidget,
}: WidgetTaskHandlerProps) {
  if (widgetAction === 'WIDGET_DELETED') {
    await device.removeWidgetConfig(widgetInfo.widgetId);
    return;
  }
  if (widgetAction === 'WIDGET_CLICK') return;
  if (widgetAction === 'WIDGET_ADDED') await applyPendingPeriod(widgetInfo.widgetId);
  const snapshot = await currentSnapshot().catch(() => null);
  renderWidget(await renderCalendarWidget(widgetInfo, snapshot));
}

async function applyPendingPeriod(widgetId: number) {
  const period = await device.takePendingWidgetPeriod(new Date());
  if (!period || (await device.getWidgetConfig(widgetId))) return;
  await device.saveWidgetConfig(widgetId, { ...DEFAULT_WIDGET_CONFIG, period });
}

export function registerWidget() {
  registerWidgetTaskHandler(widgetTaskHandler);
  registerWidgetConfigurationScreen(WidgetConfigScreen);
}

export async function updateWidgets() {
  const snapshot = await refreshSnapshot();
  await requestWidgetUpdate({
    widgetName: WIDGET_NAME,
    renderWidget: (info) => renderCalendarWidget(info, snapshot),
  });
}

export async function pinWidget(period: WidgetPeriod): Promise<boolean> {
  await device.savePendingWidgetPeriod(period);
  return requestPinWidget({ widgetName: WIDGET_NAME });
}
