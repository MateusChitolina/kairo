import { createElement } from 'react';
import { describe, expect, it } from 'vitest';

import { WidgetConfig, WidgetSnapshot } from '@/data/device';
import { DEFAULT_APPEARANCE } from '@/features/appearance/defaults';
import { holidayOccurrences } from '@/features/events/occurrences';
import { CalendarWidget } from '@/features/widget/CalendarWidget';
import { DEFAULT_WIDGET_CONFIG, PERIOD_LABELS } from '@/features/widget/config';
import { buildSnapshot, snapshotRange } from '@/features/widget/snapshot';
import { buildWidgetTree } from '@/test/androidWidgetMock';
import { todayKey } from '@/utils/date';

type Tree = { type: string; props: Record<string, unknown>; children?: Tree[] };

function texts(tree: Tree): string[] {
  const own = tree.type === 'TextWidget' ? [String(tree.props.text)] : [];
  return [...own, ...(tree.children ?? []).flatMap(texts)];
}

function uris(tree: Tree): string[] {
  const data = tree.props.clickActionData as { uri?: string } | undefined;
  return [...(data?.uri ? [data.uri] : []), ...(tree.children ?? []).flatMap(uris)];
}

function render(
  snapshot: WidgetSnapshot | null,
  config: Partial<WidgetConfig>,
  size = { width: 320, height: 220 },
) {
  const element = createElement(CalendarWidget, {
    snapshot,
    config: { ...DEFAULT_WIDGET_CONFIG, ...config },
    ...size,
  });
  return buildWidgetTree(element) as unknown as Tree;
}

const range = snapshotRange(todayKey(), 0);
const snapshot = buildSnapshot(
  holidayOccurrences(range.start, range.end, '#0B8043'),
  [],
  DEFAULT_APPEARANCE,
  range,
);

describe('desenho do widget', () => {
  it('sem snapshot pede para abrir o app', () => {
    expect(texts(render(null, {}))).toEqual(['Abra o Kairo para carregar o calendário.']);
  });

  it.each(Object.keys(PERIOD_LABELS) as WidgetConfig['period'][])(
    'período %s monta sem erro',
    (period) => {
      const tree = render(snapshot, { period, appearance: 'custom', background_opacity: 0.7 });
      expect(
        uris(tree).filter((uri) => uri.startsWith('kairo:///day/')).length,
      ).toBeGreaterThanOrEqual(7);
      expect(uris(tree)).toContain('kairo:///event/new');
    },
  );

  it('sem cabeçalho não tem o botão de novo compromisso', () => {
    expect(uris(render(snapshot, { show_header: false }))).not.toContain('kairo:///event/new');
  });
});
