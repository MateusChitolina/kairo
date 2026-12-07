import { AppearanceSettings } from '@/data/types';
import { INK_DARK, INK_LIGHT, mix, readableOn } from '@/utils/color';

export type ThemeColors = {
  isDark: boolean;
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  onPrimary: string;
  negative: string;
  negativeSoft: string;
  holiday: string;
};

// Tudo é derivado do fundo escolhido: superfícies e bordas são o fundo puxado em
// direção à cor do texto, então qualquer cor de fundo continua harmônica e legível.
export function buildPalette(settings: AppearanceSettings): ThemeColors {
  const background = settings.background_color;
  const text =
    settings.text_mode === 'light'
      ? INK_LIGHT
      : settings.text_mode === 'dark'
        ? INK_DARK
        : readableOn(background);
  const isDark = text === INK_LIGHT;
  const accent = settings.accent_color;
  const negative = isDark ? '#F28B82' : '#C5221F';
  return {
    isDark,
    background,
    surface: mix(background, text, isDark ? 0.07 : 0.04),
    surfaceMuted: mix(background, text, isDark ? 0.12 : 0.08),
    border: mix(background, text, isDark ? 0.16 : 0.13),
    text,
    textSecondary: mix(text, background, 0.28),
    textMuted: mix(text, background, 0.5),
    primary: accent,
    primarySoft: mix(background, accent, isDark ? 0.22 : 0.16),
    onPrimary: readableOn(accent),
    negative,
    negativeSoft: mix(background, negative, 0.16),
    holiday: settings.holiday_color,
  };
}

export const TEXT_SCALE: Record<AppearanceSettings['text_scale'], number> = {
  sm: 0.9,
  md: 1,
  lg: 1.12,
};
