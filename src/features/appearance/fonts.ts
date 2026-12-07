import * as Font from 'expo-font';

import { FONT_FAMILIES, FontFamily } from '@/constants/fonts';

export function findFamily(id: string): FontFamily {
  return FONT_FAMILIES.find((family) => family.id === id) ?? FONT_FAMILIES[0];
}

export function nearestWeight(family: FontFamily, weight: number): number {
  return Object.keys(family.files)
    .map(Number)
    .reduce((best, candidate) =>
      Math.abs(candidate - weight) < Math.abs(best - weight) ? candidate : best,
    );
}

export function fontName(familyId: string, weight: number): string {
  const family = findFamily(familyId);
  return `${family.id}-${nearestWeight(family, weight)}`;
}

const loaded = new Set<string>();

export async function loadFontFamilies(ids: string[], weights?: number[]): Promise<void> {
  const sources: Record<string, number> = {};
  for (const id of ids) {
    const family = findFamily(id);
    for (const [weight, file] of Object.entries(family.files)) {
      const name = `${family.id}-${weight}`;
      if (weights && !weights.includes(nearestWeight(family, Number(weight)))) continue;
      if (!loaded.has(name)) sources[name] = file;
    }
  }
  if (Object.keys(sources).length === 0) return;
  await Font.loadAsync(sources);
  Object.keys(sources).forEach((name) => loaded.add(name));
}
