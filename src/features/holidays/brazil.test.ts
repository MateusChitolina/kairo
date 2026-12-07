import { describe, expect, it } from 'vitest';

import { brazilianHolidays, easterSunday, holidaysInRange } from '@/features/holidays/brazil';

describe('feriados do Brasil', () => {
  it('calcula a Páscoa', () => {
    expect(easterSunday(2026)).toBe('2026-04-05');
    expect(easterSunday(2027)).toBe('2027-03-28');
    expect(easterSunday(2024)).toBe('2024-03-31');
  });

  it('deriva Carnaval, Sexta-feira Santa e Corpus Christi da Páscoa', () => {
    const holidays = brazilianHolidays(2026);
    const date = (name: string) =>
      holidays.filter((item) => item.name === name).map((item) => item.date);
    expect(date('Carnaval')).toEqual(['2026-02-16', '2026-02-17']);
    expect(date('Sexta-feira Santa')).toEqual(['2026-04-03']);
    expect(date('Corpus Christi')).toEqual(['2026-06-04']);
  });

  it('lista os feriados de um intervalo que atravessa o ano', () => {
    expect(holidaysInRange('2026-12-20', '2027-01-05').map((item) => item.name)).toEqual([
      'Véspera de Natal',
      'Natal',
      'Véspera de Ano Novo',
      'Ano Novo',
    ]);
  });
});
