import AsyncStorage from '@react-native-async-storage/async-storage';

import { DeviceRepository } from '@/data/device';
import { LocalDatabase } from '@/data/local/database';
import { createLocalDeviceRepository } from '@/data/local/device';
import { createLocalRepositories } from '@/data/local/repositories';
import { Repositories } from '@/data/repositories';

// Implementação ativa da camada de dados. Na Fase 3 este arquivo passa a exportar
// a implementação do Supabase.
export const repositories: Repositories = createLocalRepositories(new LocalDatabase(AsyncStorage));

// Sempre local: configuração dos widgets e o snapshot que eles leem.
export const device: DeviceRepository = createLocalDeviceRepository(AsyncStorage);
