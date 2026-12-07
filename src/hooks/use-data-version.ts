import { useSyncExternalStore } from 'react';

import { dataVersion, subscribeChanges } from '@/data/changes';

// Muda sempre que a camada de dados grava algo; telas usam para recarregar.
export function useDataVersion(): number {
  return useSyncExternalStore(subscribeChanges, dataVersion, dataVersion);
}
