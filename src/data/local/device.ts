import { DeviceRepository, WidgetConfig, WidgetPeriod, WidgetSnapshot } from '@/data/device';

export interface DeviceStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

const SNAPSHOT_KEY = 'kairo/widget_snapshot';
const PENDING_KEY = 'kairo/widget_pending';
// Se o usuário cancelar o pedido de fixar, a escolha não pode ir parar num widget
// colocado depois pelo launcher.
const PENDING_TTL_MS = 2 * 60 * 1000;
const configKey = (widgetId: number) => `kairo/widget_config/${widgetId}`;

async function readJson<T>(storage: DeviceStorage, key: string): Promise<T | null> {
  const raw = await storage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function createLocalDeviceRepository(storage: DeviceStorage): DeviceRepository {
  return {
    getSnapshot: () => readJson<WidgetSnapshot>(storage, SNAPSHOT_KEY),
    saveSnapshot: (snapshot) => storage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot)),
    getWidgetConfig: (widgetId) => readJson<WidgetConfig>(storage, configKey(widgetId)),
    saveWidgetConfig: (widgetId, config) =>
      storage.setItem(configKey(widgetId), JSON.stringify(config)),
    removeWidgetConfig: (widgetId) => storage.removeItem(configKey(widgetId)),
    savePendingWidgetPeriod: (period) =>
      storage.setItem(PENDING_KEY, JSON.stringify({ period, saved_at: Date.now() })),
    async takePendingWidgetPeriod(now) {
      const pending = await readJson<{ period: WidgetPeriod; saved_at: number }>(
        storage,
        PENDING_KEY,
      );
      if (!pending) return null;
      await storage.removeItem(PENDING_KEY);
      return now.getTime() - pending.saved_at <= PENDING_TTL_MS ? pending.period : null;
    },
  };
}
