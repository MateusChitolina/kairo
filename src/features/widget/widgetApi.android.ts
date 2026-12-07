import { isRunningInExpoGo } from 'expo';

type WidgetApi = typeof import('@/features/widget/native');

// No Expo Go o módulo nativo do widget não existe e a lib lança erro já ao ser
// importada; por isso ela só é carregada fora dele.
export function widgetApi(): WidgetApi | null {
  if (isRunningInExpoGo()) return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('@/features/widget/native');
}
