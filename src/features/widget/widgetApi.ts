// Widget só existe no Android (widgetApi.android.ts).
export function widgetApi(): typeof import('@/features/widget/native') | null {
  return null;
}
