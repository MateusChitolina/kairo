import { describe, expect, it } from 'vitest';

import { expandEvent } from '@/features/events/expand';
import { planReminders } from '@/features/reminders/schedule';
import { makeEvent, makeTimedEvent } from '@/test/factories';

describe('lembretes', () => {
  const now = new Date(2026, 11, 6, 12, 0);

  it('horário: minutos antes do início; ignora passados e além de 30 dias', () => {
    const event = makeTimedEvent('2026-12-06T15:00', '2026-12-06T16:00', {
      id: 'a',
      title: 'Dentista',
      recurrence_freq: 'weekly',
    });
    const occurrences = expandEvent(event, [], '2026-12-01', '2027-02-01');
    const planned = planReminders(occurrences, new Map([['a', [30, 240]]]), now, '24h');
    expect(planned[0].at).toEqual(new Date(2026, 11, 6, 14, 30));
    expect(planned[0].body).toBe('Hoje, às 15:00');
    expect(planned.every((item) => item.at > now)).toBe(true);
    expect(planned.at(-1)!.at <= new Date(2027, 0, 5, 12, 0)).toBe(true);
    expect(
      planned.some((item) => item.at.getTime() === new Date(2026, 11, 6, 11, 0).getTime()),
    ).toBe(false);
  });

  it('dia inteiro: no dia às 9h e 1 dia antes às 9h', () => {
    const event = makeEvent({
      id: 'b',
      title: 'Aniversário',
      start_date: '2026-12-10',
      end_date: '2026-12-10',
    });
    const planned = planReminders(
      expandEvent(event, [], '2026-12-01', '2026-12-31'),
      new Map([['b', [-540, 900]]]),
      now,
      '24h',
    );
    expect(planned.map((item) => item.at)).toEqual([
      new Date(2026, 11, 9, 9, 0),
      new Date(2026, 11, 10, 9, 0),
    ]);
    expect(planned[0].body).toBe('10/12, dia inteiro');
  });
});
