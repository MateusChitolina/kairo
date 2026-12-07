import { describe, expect, it } from 'vitest';

import { expandEvent } from '@/features/events/expand';
import { fitWeek, layoutWeek } from '@/features/events/layout';
import { makeEvent, makeTimedEvent } from '@/test/factories';
import { weekDays } from '@/utils/date';

const week = weekDays('2026-12-06');

function occurrencesOf(...events: ReturnType<typeof makeEvent>[]) {
  return events.flatMap((event) => expandEvent(event, [], week[0], week[6]));
}

describe('distribuição na semana', () => {
  it('barra de vários dias atravessa colunas e marca continuação', () => {
    const trip = makeEvent({ id: 'trip', start_date: '2026-12-04', end_date: '2026-12-08' });
    const [item] = layoutWeek(week, occurrencesOf(trip));
    expect(item).toMatchObject({
      startCol: 0,
      endCol: 2,
      lane: 0,
      continuesBefore: true,
      continuesAfter: false,
    });
  });

  it('itens do mesmo dia vão para faixas diferentes; barras ficam em cima', () => {
    const meeting = makeTimedEvent('2026-12-08T10:00:00', '2026-12-08T11:00:00', { id: 'm' });
    const trip = makeEvent({ id: 'trip', start_date: '2026-12-07', end_date: '2026-12-09' });
    const items = layoutWeek(week, occurrencesOf(meeting, trip));
    expect(items.map((item) => [item.occurrence.event.id, item.lane])).toEqual([
      ['trip', 0],
      ['m', 1],
    ]);
  });

  it('esconde o que não cabe e conta por dia', () => {
    const events = [1, 2, 3, 4].map((hour) =>
      makeTimedEvent(`2026-12-08T0${hour}:00:00`, `2026-12-08T0${hour}:30:00`, { id: `e${hour}` }),
    );
    const items = layoutWeek(week, occurrencesOf(...events));
    const fitted = fitWeek(items, 7, 3);
    expect(fitted.items).toHaveLength(2);
    expect(fitted.hiddenPerDay[2]).toBe(2);
    expect(fitWeek(items, 7, 4).hiddenPerDay[2]).toBe(0);
  });

  it('barra é escondida inteira se não couber em algum dos dias', () => {
    const trip = makeEvent({ id: 'trip', start_date: '2026-12-07', end_date: '2026-12-08' });
    const crowded = [1, 2].map((hour) =>
      makeTimedEvent(`2026-12-08T0${hour}:00:00`, `2026-12-08T0${hour}:30:00`, { id: `c${hour}` }),
    );
    const fitted = fitWeek(layoutWeek(week, occurrencesOf(trip, ...crowded)), 7, 2);
    expect(fitted.items.map((item) => item.occurrence.event.id)).toEqual(['trip']);
    expect(fitted.hiddenPerDay[1]).toBe(0);
    expect(fitted.hiddenPerDay[2]).toBe(2);
  });
});
