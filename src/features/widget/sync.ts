import { device, repositories } from '@/data';
import { WidgetSnapshot } from '@/data/device';
import { DEFAULT_APPEARANCE } from '@/features/appearance/defaults';
import { loadOccurrences } from '@/features/events/occurrences';
import { buildSnapshot, snapshotRange } from '@/features/widget/snapshot';
import { todayKey, toDateKey } from '@/utils/date';

// Regrava o snapshot com tudo (inclusive agendas ocultas e feriados): cada widget
// filtra pela própria configuração na hora de desenhar.
export async function refreshSnapshot(): Promise<WidgetSnapshot> {
  const settings = { ...DEFAULT_APPEARANCE, ...(await repositories.appearance.get()) };
  const range = snapshotRange(todayKey(), settings.week_starts_on);
  const [occurrences, calendars] = await Promise.all([
    loadOccurrences(
      range.start,
      range.end,
      { show_holidays: true, holiday_color: settings.holiday_color },
      { includeHidden: true },
    ),
    repositories.calendars.list(),
  ]);
  const snapshot = buildSnapshot(occurrences, calendars, settings, range);
  await device.saveSnapshot(snapshot);
  return snapshot;
}

// O widget se redesenha sozinho a cada 30 min; na virada do dia o snapshot é refeito
// para o "hoje" e o período andarem junto.
export async function currentSnapshot(): Promise<WidgetSnapshot> {
  const stored = await device.getSnapshot();
  if (stored && toDateKey(new Date(stored.generated_at)) === todayKey()) return stored;
  return refreshSnapshot();
}
