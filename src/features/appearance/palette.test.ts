import { describe, expect, it } from 'vitest';

import { DEFAULT_APPEARANCE } from '@/features/appearance/defaults';
import { buildPalette } from '@/features/appearance/palette';
import { contrastRatio } from '@/utils/color';

describe('paleta derivada do fundo', () => {
  it('fundo escuro gera texto claro e superfícies próximas do fundo', () => {
    const palette = buildPalette(DEFAULT_APPEARANCE);
    expect(palette.isDark).toBe(true);
    expect(palette.text).toBe('#FFFFFF');
    expect(contrastRatio(palette.surface, palette.background)).toBeLessThan(1.4);
  });

  it('qualquer fundo mantém texto com contraste de leitura', () => {
    for (const background of ['#F7F3EE', '#7A1F3D', '#F6BF26', '#3A7BD5', '#808080']) {
      const palette = buildPalette({ ...DEFAULT_APPEARANCE, background_color: background });
      expect(contrastRatio(palette.text, palette.background)).toBeGreaterThanOrEqual(3.9);
    }
  });

  it('respeita a escolha manual de texto claro ou escuro', () => {
    const light = buildPalette({
      ...DEFAULT_APPEARANCE,
      background_color: '#F7F3EE',
      text_mode: 'light',
    });
    expect(light.text).toBe('#FFFFFF');
  });

  it('texto do botão de destaque fica legível', () => {
    const palette = buildPalette({ ...DEFAULT_APPEARANCE, accent_color: '#FDD663' });
    expect(contrastRatio(palette.onPrimary, palette.primary)).toBeGreaterThan(4.5);
  });
});
