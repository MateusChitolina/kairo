import { describe, expect, it } from 'vitest';

import { WidgetConfig } from '@/data/device';
import { DEFAULT_APPEARANCE } from '@/features/appearance/defaults';
import { expandEvent } from '@/features/events/expand';
import { holidayOccurrences } from '@/features/events/occurrences';
import { DEFAULT_WIDGET_CONFIG } from '@/features/widget/config';
import {
  detailFor,
  isSideBySide,
  itemsOnDay,
  shownCalendarIds,
  widgetBlocks,
} from '@/features/widget/layout';
import { buildSnapshot, snapshotRange } from '@/features/widget/snapshot';
import { makeTimedEvent } from '@/test/factories';

const config = (patch: Partial<WidgetConfig> = {}): WidgetConfig => ({
  ...DEFAULT_WIDGET_CONFIG,
  ...patch,
});

describe('snapshot do widget', () => {
  it('cobre a grade do mês atual até o fim do mês seguinte ao próximo', () => {
    expect(snapshotRange('2026-12-06', 0)).toEqual({ start: '2026-11-29', end: '2027-03-06' });
  });

  it('guarda tema e compromissos já expandidos', () => {
    const range = snapshotRange('2026-12-06', 0);
    const event = makeTimedEvent('2026-12-01T19:00', '2026-12-01T20:00', {
      calendar_id: 'cal-1',
      title: 'Pilates',
      recurrence_freq: 'weekly',
    });
    const occurrences = [
      ...expandEvent(event, [], range.start, range.end).map((item) => ({
        ...item,
        color: '#7986CB',
        calendarName: '',
      })),
      ...holidayOccurrences(range.start, range.end, '#0B8043'),
    ];
    const calendar = {
      id: 'cal-1',
      nome: 'Pessoal',
      cor: '#7986CB',
      visible: true,
      is_default: true,
      position: 0,
      created_at: '',
      updated_at: '',
    };
    const snapshot = buildSnapshot(occurrences, [calendar], DEFAULT_APPEARANCE, range);
    expect(snapshot.theme.primary).toBe(DEFAULT_APPEARANCE.accent_color);
    expect(snapshot.items.filter((item) => item.title === 'Pilates')).toHaveLength(14);
    expect(snapshot.items.find((item) => item.title === 'Pilates')?.time).toBe('19:00');

    const ids = shownCalendarIds(config(), snapshot);
    expect(itemsOnDay(snapshot, config(), ids, '2026-12-25').map((item) => item.title)).toEqual([
      'Natal',
    ]);
    expect(itemsOnDay(snapshot, config({ holidays: 'hide' }), ids, '2026-12-25')).toEqual([]);
    expect(itemsOnDay(snapshot, config({ calendar_ids: [] }), ids, '2026-12-08')).toHaveLength(1);
    expect(
      itemsOnDay(snapshot, config({ calendar_ids: [] }), new Set(), '2026-12-08'),
    ).toHaveLength(0);
  });
});

describe('período e detalhe do widget', () => {
  it('semanas começando na semana atual ou em hoje', () => {
    const [block] = widgetBlocks(config({ period: 'week2' }), '2026-12-09', 0);
    expect(block.weeks.map((week) => week[0])).toEqual(['2026-12-06', '2026-12-13']);
    expect(block.title).toBe('6 – 19 de dez. de 2026');
    const [fromToday] = widgetBlocks(config({ period: 'week1', start: 'today' }), '2026-12-09', 0);
    expect(fromToday.weeks[0][0]).toBe('2026-12-09');
  });

  it('mês sem semanas inteiras do mês seguinte e 2 meses', () => {
    const [month] = widgetBlocks(config({ period: 'month' }), '2026-12-09', 0);
    expect(month.weeks).toHaveLength(5);
    const blocks = widgetBlocks(config({ period: 'month2' }), '2026-12-09', 0);
    expect(blocks.map((block) => block.title)).toEqual(['Dezembro de 2026', 'Janeiro de 2027']);
  });

  it('detalhe automático pelo espaço da célula', () => {
    const two = widgetBlocks(config({ period: 'week2' }), '2026-12-09', 0);
    expect(detailFor(config({ period: 'week2' }), two, { width: 320, height: 200 })).toEqual({
      level: 'titles',
      lanes: 3,
    });
    const month = widgetBlocks(config({ period: 'month' }), '2026-12-09', 0);
    expect(detailFor(config({ period: 'month' }), month, { width: 320, height: 220 }).level).toBe(
      'dots',
    );
    expect(detailFor(config({ period: 'month' }), month, { width: 320, height: 170 }).level).toBe(
      'none',
    );
    const twoMonths = widgetBlocks(config({ period: 'month2' }), '2026-12-09', 0);
    expect(
      detailFor(config({ period: 'month2' }), twoMonths, { width: 320, height: 420 }).level,
    ).toBe('dots');
    expect(
      detailFor(config({ period: 'month2' }), twoMonths, { width: 320, height: 150 }).level,
    ).toBe('none');
    expect(detailFor(config({ detail: 'none' }), two, { width: 320, height: 400 }).level).toBe(
      'none',
    );
  });
});

describe('2 meses no widget', () => {
  it('fica lado a lado quando empilhado não cabe', () => {
    const blocks = widgetBlocks(config({ period: 'month2' }), '2026-12-09', 0);
    expect(isSideBySide(config({ period: 'month2' }), blocks, { width: 360, height: 420 })).toBe(
      false,
    );
    expect(isSideBySide(config({ period: 'month2' }), blocks, { width: 360, height: 190 })).toBe(
      true,
    );
  });
});
