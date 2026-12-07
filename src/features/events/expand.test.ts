import { describe, expect, it } from 'vitest';

import { expandEvent, groupByDay, occurrencesOnDay } from '@/features/events/expand';
import { makeEvent, makeException, makeTimedEvent } from '@/test/factories';

const dates = (list: { startDate: string }[]) => list.map((item) => item.startDate);

describe('expansão de compromissos', () => {
  it('compromisso avulso aparece só se tocar o intervalo', () => {
    const event = makeEvent({ start_date: '2026-12-24', end_date: '2026-12-26' });
    expect(expandEvent(event, [], '2026-12-26', '2026-12-31')).toHaveLength(1);
    expect(expandEvent(event, [], '2026-12-27', '2026-12-31')).toHaveLength(0);
  });

  it('repete toda semana com intervalo e data final', () => {
    const event = makeEvent({
      recurrence_freq: 'weekly',
      recurrence_interval: 2,
      recurrence_until: '2027-01-20',
    });
    expect(dates(expandEvent(event, [], '2026-12-01', '2027-02-28'))).toEqual([
      '2026-12-08',
      '2026-12-22',
      '2027-01-05',
      '2027-01-19',
    ]);
  });

  it('mensal no dia 31 usa o último dia dos meses curtos sem deslizar', () => {
    const event = makeEvent({
      start_date: '2027-01-31',
      end_date: '2027-01-31',
      recurrence_freq: 'monthly',
    });
    expect(dates(expandEvent(event, [], '2027-01-01', '2027-05-31'))).toEqual([
      '2027-01-31',
      '2027-02-28',
      '2027-03-31',
      '2027-04-30',
      '2027-05-31',
    ]);
  });

  it('aniversário em 29/2 cai em 28/2 nos anos não bissextos', () => {
    const event = makeEvent({
      start_date: '2028-02-29',
      end_date: '2028-02-29',
      recurrence_freq: 'yearly',
    });
    expect(dates(expandEvent(event, [], '2029-01-01', '2032-12-31'))).toEqual([
      '2029-02-28',
      '2030-02-28',
      '2031-02-28',
      '2032-02-29',
    ]);
  });

  it('repetição diária antiga não percorre desde o início e acerta o intervalo', () => {
    const event = makeEvent({
      start_date: '2000-01-01',
      end_date: '2000-01-01',
      recurrence_freq: 'daily',
      recurrence_interval: 3,
    });
    const result = expandEvent(event, [], '2026-12-01', '2026-12-10');
    expect(dates(result)).toEqual(['2026-12-01', '2026-12-04', '2026-12-07', '2026-12-10']);
  });

  it('ocorrência de vários dias que começa antes do intervalo continua aparecendo', () => {
    const event = makeEvent({
      start_date: '2026-11-30',
      end_date: '2026-12-02',
      recurrence_freq: 'monthly',
    });
    const result = expandEvent(event, [], '2026-12-01', '2026-12-31');
    expect(result.map((item) => [item.startDate, item.endDate])).toEqual([
      ['2026-11-30', '2026-12-02'],
      ['2026-12-30', '2027-01-01'],
    ]);
  });

  it('aplica exceções: pula uma e altera outra', () => {
    const event = makeEvent({ recurrence_freq: 'weekly' });
    const exceptions = [
      makeException({ occurrence_date: '2026-12-15', kind: 'skipped' }),
      makeException({
        id: 'exc-2',
        occurrence_date: '2026-12-22',
        kind: 'overridden',
        title: 'Ceia',
        start_date: '2026-12-24',
        end_date: '2026-12-24',
      }),
    ];
    const result = expandEvent(event, exceptions, '2026-12-01', '2026-12-31');
    expect(result.map((item) => [item.startDate, item.title, item.occurrenceDate])).toEqual([
      ['2026-12-08', 'Compromisso', '2026-12-08'],
      ['2026-12-24', 'Ceia', '2026-12-22'],
      ['2026-12-29', 'Compromisso', '2026-12-29'],
    ]);
  });

  it('ocorrência movida para dentro do intervalo aparece mesmo com data original fora', () => {
    const event = makeEvent({
      recurrence_freq: 'monthly',
      start_date: '2026-11-08',
      end_date: '2026-11-08',
    });
    const moved = makeException({
      occurrence_date: '2026-11-08',
      kind: 'overridden',
      start_date: '2026-12-02',
      end_date: '2026-12-02',
    });
    expect(dates(expandEvent(event, [moved], '2026-12-01', '2026-12-05'))).toEqual(['2026-12-02']);
  });

  it('compromisso com horário repete mantendo a hora local', () => {
    const event = makeTimedEvent('2026-12-01T19:36:00', '2026-12-01T20:36:00', {
      recurrence_freq: 'daily',
    });
    const [, second] = expandEvent(event, [], '2026-12-01', '2026-12-02');
    expect(second.startsAt?.getHours()).toBe(19);
    expect(second.startsAt?.getMinutes()).toBe(36);
    expect(second.startDate).toBe('2026-12-02');
  });

  it('compromisso que termina à meia-noite ocupa só o dia de início', () => {
    const event = makeTimedEvent('2026-12-01T22:00:00', '2026-12-02T00:00:00');
    const [occurrence] = expandEvent(event, [], '2026-12-01', '2026-12-31');
    expect(occurrence.endDate).toBe('2026-12-01');
  });

  it('ordena e agrupa por dia: vários dias primeiro, depois por horário', () => {
    const lunch = makeTimedEvent('2026-12-08T12:00:00', '2026-12-08T13:00:00', {
      id: 'lunch',
      title: 'Almoço',
    });
    const morning = makeTimedEvent('2026-12-08T08:00:00', '2026-12-08T09:00:00', {
      id: 'morning',
      title: 'Café',
    });
    const trip = makeEvent({
      id: 'trip',
      title: 'Viagem',
      start_date: '2026-12-07',
      end_date: '2026-12-09',
    });
    const all = [lunch, morning, trip].flatMap((event) =>
      expandEvent(event, [], '2026-12-01', '2026-12-31'),
    );
    expect(occurrencesOnDay(all, '2026-12-08').map((item) => item.title)).toEqual([
      'Viagem',
      'Café',
      'Almoço',
    ]);
    const byDay = groupByDay(all, ['2026-12-07', '2026-12-08', '2026-12-09']);
    expect(byDay.get('2026-12-09')?.map((item) => item.title)).toEqual(['Viagem']);
  });
});
