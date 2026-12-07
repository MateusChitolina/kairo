import { describe, expect, it } from 'vitest';

import { periodTitle, periodWeeks } from '@/features/navigation/period';

describe('período exibido', () => {
  it('mês tem 6 semanas e 2 semanas começa na semana do dia', () => {
    expect(periodWeeks('month', '2026-12-05', 0)).toHaveLength(6);
    const fortnight = periodWeeks('fortnight', '2026-12-09', 0);
    expect(fortnight[0][0]).toBe('2026-12-06');
    expect(fortnight[1][6]).toBe('2026-12-19');
  });

  it('títulos em português', () => {
    expect(periodTitle('month', '2026-12-05', 0)).toBe('Dezembro de 2026');
    expect(periodTitle('fortnight', '2026-12-09', 0)).toBe('6 – 19 de dez. de 2026');
    expect(periodTitle('fortnight', '2026-12-01', 0)).toBe('29 de nov. – 12 de dez. de 2026');
    expect(periodTitle('fortnight', '2026-12-28', 0)).toBe(
      '27 de dez. de 2026 – 9 de jan. de 2027',
    );
  });
});
