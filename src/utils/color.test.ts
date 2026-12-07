import { describe, expect, it } from 'vitest';

import {
  contrastRatio,
  hexToHsl,
  hslToHex,
  isDark,
  mix,
  normalizeHex,
  readableOn,
} from '@/utils/color';

describe('cores', () => {
  it('normaliza hex digitado pelo usuário', () => {
    expect(normalizeHex('abc')).toBe('#AABBCC');
    expect(normalizeHex(' #12ab9f ')).toBe('#12AB9F');
    expect(normalizeHex('#12ab9')).toBeNull();
    expect(normalizeHex('azul')).toBeNull();
  });

  it('converte hex <-> hsl sem perder a cor', () => {
    for (const hex of ['#D4AF7A', '#121214', '#FFFFFF', '#3F51B5', '#0B8043']) {
      expect(hslToHex(hexToHsl(hex))).toBe(hex);
    }
  });

  it('calcula contraste WCAG', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0);
    expect(contrastRatio('#777777', '#777777')).toBe(1);
  });

  it('escolhe texto legível sobre o fundo', () => {
    expect(readableOn('#121214')).toBe('#FFFFFF');
    expect(readableOn('#F7F3EE')).not.toBe('#FFFFFF');
    expect(readableOn('#F6BF26')).not.toBe('#FFFFFF');
    expect(isDark('#3F51B5')).toBe(true);
  });

  it('mistura cores', () => {
    expect(mix('#000000', '#FFFFFF', 0.5)).toBe('#808080');
    expect(mix('#123456', '#FFFFFF', 0)).toBe('#123456');
  });
});
