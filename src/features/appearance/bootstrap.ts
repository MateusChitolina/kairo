import { repositories } from '@/data';
import { AppearanceSettings } from '@/data/types';
import { DEFAULT_APPEARANCE, DEFAULT_CALENDARS } from '@/features/appearance/defaults';

// Primeira abertura: cria as agendas padrão e a aparência padrão. Também completa
// preferências que não existiam em versões anteriores do app.
export async function ensureInitialData(): Promise<AppearanceSettings> {
  const calendars = await repositories.calendars.list();
  if (calendars.length === 0) {
    for (const calendar of DEFAULT_CALENDARS) await repositories.calendars.create(calendar);
  }
  const stored = await repositories.appearance.get();
  if (stored) return { ...DEFAULT_APPEARANCE, ...stored };
  return repositories.appearance.save(DEFAULT_APPEARANCE);
}
