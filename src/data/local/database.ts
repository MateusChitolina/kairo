import {
  AppearanceSettings,
  Calendar,
  CalendarEvent,
  EventException,
  EventReminder,
} from '@/data/types';

export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export type Collections = {
  calendars: Calendar[];
  events: CalendarEvent[];
  event_exceptions: EventException[];
  event_reminders: EventReminder[];
  appearance: AppearanceSettings | null;
};

export type CollectionName = keyof Collections;

const COLLECTIONS: CollectionName[] = [
  'calendars',
  'events',
  'event_exceptions',
  'event_reminders',
  'appearance',
];

export const SCHEMA_VERSION = 1;
const PREFIX = 'kairo/';
const VERSION_KEY = `${PREFIX}schema_version`;

function emptyCollections(): Collections {
  return { calendars: [], events: [], event_exceptions: [], event_reminders: [], appearance: null };
}

export class StorageFullError extends Error {
  constructor() {
    super('Sem espaço para salvar no aparelho.');
  }
}

// Cada coleção é uma chave do AsyncStorage, lida uma vez para a memória. As
// gravações passam por uma fila única para que duas não escrevam ao mesmo tempo
// e a última versão de cada coleção sempre vença.
export class LocalDatabase {
  private data: Collections | null = null;
  private loading: Promise<Collections> | null = null;
  private queue: Promise<void> = Promise.resolve();

  constructor(private storage: KeyValueStorage) {}

  ready(): Promise<Collections> {
    if (this.data) return Promise.resolve(this.data);
    if (!this.loading) this.loading = this.load();
    return this.loading;
  }

  private async load(): Promise<Collections> {
    const loaded = emptyCollections();
    const values = await Promise.all(
      COLLECTIONS.map((name) => this.storage.getItem(PREFIX + name)),
    );
    COLLECTIONS.forEach((name, index) => {
      const raw = values[index];
      if (raw) (loaded as Record<CollectionName, unknown>)[name] = JSON.parse(raw);
    });
    const storedVersion = Number((await this.storage.getItem(VERSION_KEY)) ?? SCHEMA_VERSION);
    if (storedVersion !== SCHEMA_VERSION) {
      throw new Error(`Formato de dados ${storedVersion} não suportado por esta versão do app.`);
    }
    this.data = loaded;
    return loaded;
  }

  async write<K extends CollectionName>(name: K, value: Collections[K]): Promise<void> {
    const data = await this.ready();
    data[name] = value;
    const serialized = JSON.stringify(value);
    const task = this.queue.then(async () => {
      try {
        await this.storage.setItem(PREFIX + name, serialized);
        await this.storage.setItem(VERSION_KEY, String(SCHEMA_VERSION));
      } catch (error) {
        if (error instanceof Error && /quota|full|space/i.test(error.message)) {
          throw new StorageFullError();
        }
        throw error;
      }
    });
    this.queue = task.catch(() => undefined);
    await task;
  }
}
