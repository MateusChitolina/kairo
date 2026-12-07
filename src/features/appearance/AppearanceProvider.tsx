import * as SplashScreen from 'expo-splash-screen';
import { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { subscribeChanges } from '@/data/changes';
import { repositories } from '@/data';
import { AppearanceSettings } from '@/data/types';
import { ensureInitialData } from '@/features/appearance/bootstrap';
import { DEFAULT_APPEARANCE } from '@/features/appearance/defaults';
import { fontName, loadFontFamilies } from '@/features/appearance/fonts';
import { buildPalette, TEXT_SCALE, ThemeColors } from '@/features/appearance/palette';

export type Theme = ThemeColors & {
  settings: AppearanceSettings;
  scale: number;
  heading: (weight?: number) => string;
  body: (weight?: number) => string;
};

type AppearanceContextValue = {
  theme: Theme;
  settings: AppearanceSettings;
  update: (patch: Partial<AppearanceSettings>) => Promise<void>;
};

const AppearanceContext = createContext<AppearanceContextValue | null>(null);

export function buildTheme(settings: AppearanceSettings): Theme {
  return {
    ...buildPalette(settings),
    settings,
    scale: TEXT_SCALE[settings.text_scale] ?? 1,
    heading: (weight = 700) => fontName(settings.heading_font, weight),
    body: (weight = 400) => fontName(settings.body_font, weight),
  };
}

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppearanceSettings | null>(null);
  const [failure, setFailure] = useState('');
  const current = useRef<AppearanceSettings | null>(null);

  async function apply(next: AppearanceSettings) {
    await loadFontFamilies([next.heading_font, next.body_font]);
    current.current = next;
    setSettings(next);
  }

  useEffect(() => {
    ensureInitialData()
      .then(apply)
      .catch((error: unknown) =>
        setFailure(error instanceof Error ? error.message : 'Não foi possível abrir os dados.'),
      )
      .finally(() => SplashScreen.hideAsync().catch(() => undefined));
  }, []);

  // Restaurar um backup troca a aparência por fora desta tela.
  useEffect(
    () =>
      subscribeChanges(() => {
        repositories.appearance
          .get()
          .then((stored) => {
            if (stored && stored.updated_at !== current.current?.updated_at) {
              return apply({ ...DEFAULT_APPEARANCE, ...stored });
            }
          })
          .catch(() => undefined);
      }),
    [],
  );

  if (failure) {
    return (
      <View style={styles.failure}>
        <Text style={styles.failureText}>{failure}</Text>
      </View>
    );
  }
  if (!settings) return <View style={styles.loading} />;

  const value: AppearanceContextValue = {
    theme: buildTheme(settings),
    settings,
    update: async (patch) => {
      const base = current.current ?? settings;
      const next = { ...base, ...patch };
      await apply(next);
      const saved = await repositories.appearance.save(next);
      current.current = saved;
      setSettings(saved);
    },
  };

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance(): AppearanceContextValue {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error('useAppearance fora do AppearanceProvider');
  return context;
}

export function useTheme(): Theme {
  return useAppearance().theme;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: DEFAULT_APPEARANCE.background_color,
  },
  failure: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: DEFAULT_APPEARANCE.background_color,
  },
  failureText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
  },
});
