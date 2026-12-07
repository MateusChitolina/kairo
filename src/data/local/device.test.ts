import { describe, expect, it } from 'vitest';

import { createLocalDeviceRepository, DeviceStorage } from '@/data/local/device';

function memoryStorage(): DeviceStorage {
  const items = new Map<string, string>();
  return {
    getItem: async (key) => items.get(key) ?? null,
    setItem: async (key, value) => void items.set(key, value),
    removeItem: async (key) => void items.delete(key),
  };
}

describe('período pendente do widget', () => {
  it('vale uma vez só', async () => {
    const repo = createLocalDeviceRepository(memoryStorage());
    await repo.savePendingWidgetPeriod('month');
    expect(await repo.takePendingWidgetPeriod(new Date())).toBe('month');
    expect(await repo.takePendingWidgetPeriod(new Date())).toBeNull();
  });

  it('expira se o pedido de fixar foi cancelado', async () => {
    const repo = createLocalDeviceRepository(memoryStorage());
    await repo.savePendingWidgetPeriod('week1');
    const later = new Date(Date.now() + 3 * 60 * 1000);
    expect(await repo.takePendingWidgetPeriod(later)).toBeNull();
  });
});
