'use no memo';

import { FlexWidget, TextWidget } from 'react-native-android-widget';
import type { ColorProp, HexColor } from 'react-native-android-widget';

import { SnapshotItem, WidgetConfig, WidgetSnapshot } from '@/data/device';
import { WIDGET_FONT_FILES } from '@/features/widget/fontFiles';
import {
  detailFor,
  isSideBySide,
  itemsOnDay,
  shownCalendarIds,
  WIDGET_METRICS,
  WidgetBlock,
  WidgetDetailLevel,
  widgetBlocks,
} from '@/features/widget/layout';
import { hexToRgb, isHexColor, mix, normalizeHex, readableOn } from '@/utils/color';
import { dateKeyParts, MONTH_NAMES, todayKey, weekdayHeaders } from '@/utils/date';

type Colors = {
  background: ColorProp;
  text: HexColor;
  muted: HexColor;
  primary: HexColor;
  onPrimary: HexColor;
  border: HexColor;
};

function hex(color: string, fallback: HexColor): HexColor {
  return isHexColor(color) ? (normalizeHex(color) as HexColor) : fallback;
}

function rgba(color: string, alpha: number): ColorProp {
  const { r, g, b } = hexToRgb(color);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function widgetColors(snapshot: WidgetSnapshot, config: WidgetConfig): Colors {
  const theme = snapshot.theme;
  const custom = config.appearance === 'custom';
  const background = custom ? config.background_color : theme.background;
  const primary = custom ? config.accent_color : theme.primary;
  const text = custom ? readableOn(background) : theme.text;
  return {
    background:
      custom && config.background_opacity < 1
        ? rgba(background, config.background_opacity)
        : hex(background, '#121214'),
    text: hex(text, '#FFFFFF'),
    muted: hex(custom ? mix(background, text, 0.5) : theme.text_muted, '#888888'),
    primary: hex(primary, '#D4AF7A'),
    onPrimary: hex(custom ? readableOn(primary) : theme.on_primary, '#121214'),
    border: hex(custom ? mix(background, text, 0.15) : theme.border, '#333333'),
  };
}

function font(familyId: string, weight: number): string | undefined {
  const files = WIDGET_FONT_FILES[familyId];
  if (!files) return undefined;
  const nearest = Object.keys(files)
    .map(Number)
    .reduce((best, candidate) =>
      Math.abs(candidate - weight) < Math.abs(best - weight) ? candidate : best,
    );
  return files[nearest];
}

function headerTitle(blocks: WidgetBlock[]): string {
  if (blocks.length === 1) return blocks[0].title;
  const months = blocks.map((block) => MONTH_NAMES[(block.month ?? 1) - 1]);
  return `${months[0]} e ${months[1].toLowerCase()}`;
}

function Cell({
  day,
  items,
  outside,
  isToday,
  detail,
  colors,
  numberFont,
  bodyFont,
}: {
  day: string;
  items: SnapshotItem[];
  outside: boolean;
  isToday: boolean;
  detail: WidgetDetailLevel;
  colors: Colors;
  numberFont?: string;
  bodyFont?: string;
}) {
  const hidden = detail.level === 'titles' ? Math.max(0, items.length - detail.lanes) : 0;
  const visible =
    detail.level === 'titles' ? items.slice(0, hidden > 0 ? detail.lanes - 1 : detail.lanes) : [];
  const more = hidden > 0 ? items.length - visible.length : 0;

  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: `kairo:///day/${day}` }}
      accessibilityLabel={day}
      style={{
        flex: 1,
        height: 'match_parent',
        flexDirection: 'column',
        alignItems: 'center',
        paddingHorizontal: 1,
      }}
    >
      <FlexWidget
        style={{
          width: WIDGET_METRICS.number,
          height: WIDGET_METRICS.number,
          borderRadius: WIDGET_METRICS.number / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isToday ? colors.primary : '#00000000',
        }}
      >
        <TextWidget
          text={String(dateKeyParts(day).day)}
          style={{
            fontSize: 11,
            fontFamily: numberFont,
            color: isToday ? colors.onPrimary : outside ? colors.muted : colors.text,
          }}
        />
      </FlexWidget>
      {visible.map((item, index) => (
        <FlexWidget
          key={`${item.title}-${index}`}
          style={{
            width: 'match_parent',
            height: WIDGET_METRICS.lane - 2,
            marginTop: 2,
            borderRadius: 3,
            paddingHorizontal: 2,
            justifyContent: 'center',
            backgroundColor: hex(item.color, '#7986CB'),
          }}
        >
          <TextWidget
            text={item.title}
            maxLines={1}
            truncate="END"
            style={{
              fontSize: 9,
              fontFamily: bodyFont,
              color: hex(readableOn(item.color), '#FFFFFF'),
            }}
          />
        </FlexWidget>
      ))}
      {more > 0 && (
        <TextWidget
          text={`+${more}`}
          style={{ fontSize: 9, fontFamily: bodyFont, color: colors.muted, marginTop: 2 }}
        />
      )}
      {detail.level === 'dots' && (
        <FlexWidget style={{ flexDirection: 'row', height: 5, marginTop: 2, flexGap: 2 }}>
          {items.slice(0, 3).map((item, index) => (
            <FlexWidget
              key={`${item.title}-${index}`}
              style={{
                width: 5,
                height: 5,
                borderRadius: 3,
                backgroundColor: hex(item.color, '#7986CB'),
              }}
            />
          ))}
        </FlexWidget>
      )}
    </FlexWidget>
  );
}

function Block({
  block,
  showTitle,
  snapshot,
  config,
  detail,
  colors,
  calendarIds,
}: {
  block: WidgetBlock;
  showTitle: boolean;
  snapshot: WidgetSnapshot;
  config: WidgetConfig;
  detail: WidgetDetailLevel;
  colors: Colors;
  calendarIds: Set<string>;
}) {
  const today = todayKey();
  const theme = snapshot.theme;
  const weight =
    config.appearance === 'custom' ? config.day_number_weight : theme.day_number_weight;
  const numberFont = font(theme.heading_font, weight);
  const bodyFont = font(theme.body_font, 500);

  return (
    <FlexWidget style={{ flex: 1, width: 'match_parent', flexDirection: 'column' }}>
      {showTitle && (
        <TextWidget
          text={block.title}
          style={{
            fontSize: 11,
            fontFamily: font(theme.heading_font, 700),
            color: colors.text,
            height: WIDGET_METRICS.blockTitle,
          }}
        />
      )}
      <FlexWidget
        style={{ flexDirection: 'row', width: 'match_parent', height: WIDGET_METRICS.weekdays }}
      >
        {weekdayHeaders(theme.week_starts_on, 'letter').map((label, index) => (
          <FlexWidget key={index} style={{ flex: 1, alignItems: 'center' }}>
            <TextWidget
              text={label}
              style={{ fontSize: 9, fontFamily: bodyFont, color: colors.muted }}
            />
          </FlexWidget>
        ))}
      </FlexWidget>
      {block.weeks.map((week) => (
        <FlexWidget
          key={week[0]}
          style={{
            flex: 1,
            width: 'match_parent',
            flexDirection: 'row',
            borderTopWidth: 1,
            borderTopColor: colors.border,
          }}
        >
          {week.map((day) => (
            <Cell
              key={day}
              day={day}
              items={detail.level === 'none' ? [] : itemsOnDay(snapshot, config, calendarIds, day)}
              outside={block.month !== null && dateKeyParts(day).month !== block.month}
              isToday={day === today}
              detail={detail}
              colors={colors}
              numberFont={numberFont}
              bodyFont={bodyFont}
            />
          ))}
        </FlexWidget>
      ))}
    </FlexWidget>
  );
}

export function CalendarWidget({
  snapshot,
  config,
  width,
  height,
}: {
  snapshot: WidgetSnapshot | null;
  config: WidgetConfig;
  width: number;
  height: number;
}) {
  if (!snapshot) {
    return (
      <FlexWidget
        clickAction="OPEN_APP"
        style={{
          height: 'match_parent',
          width: 'match_parent',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#121214',
          borderRadius: 22,
          padding: 12,
        }}
      >
        <TextWidget
          text="Abra o Kairo para carregar o calendário."
          style={{ fontSize: 13, color: '#FFFFFF' }}
        />
      </FlexWidget>
    );
  }

  const colors = widgetColors(snapshot, config);
  const blocks = widgetBlocks(config, todayKey(), snapshot.theme.week_starts_on);
  const detail = detailFor(config, blocks, { width, height });
  const calendarIds = shownCalendarIds(config, snapshot);
  const sideBySide = isSideBySide(config, blocks, { width, height });
  const viewUri =
    config.period === 'month' || config.period === 'month2' ? 'kairo:///' : 'kairo:///fortnight';

  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        flexDirection: 'column',
        backgroundColor: colors.background,
        borderRadius: 22,
        padding: WIDGET_METRICS.padding,
      }}
    >
      {config.show_header && (
        <FlexWidget
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            width: 'match_parent',
            height: WIDGET_METRICS.header,
          }}
        >
          <FlexWidget clickAction="OPEN_URI" clickActionData={{ uri: viewUri }} style={{ flex: 1 }}>
            <TextWidget
              text={headerTitle(blocks)}
              maxLines={1}
              truncate="END"
              style={{
                fontSize: 15,
                fontFamily: font(snapshot.theme.heading_font, 700),
                color: colors.text,
              }}
            />
          </FlexWidget>
          <FlexWidget
            clickAction="OPEN_URI"
            clickActionData={{ uri: 'kairo:///event/new' }}
            accessibilityLabel="Novo compromisso"
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.primary,
            }}
          >
            <TextWidget text="+" style={{ fontSize: 17, color: colors.onPrimary }} />
          </FlexWidget>
        </FlexWidget>
      )}
      <FlexWidget
        style={{
          flex: 1,
          width: 'match_parent',
          flexDirection: sideBySide ? 'row' : 'column',
          flexGap: blocks.length > 1 ? 6 : 0,
        }}
      >
        {blocks.map((block) => (
          <Block
            key={block.title}
            block={block}
            showTitle={blocks.length > 1}
            snapshot={snapshot}
            config={config}
            detail={detail}
            colors={colors}
            calendarIds={calendarIds}
          />
        ))}
      </FlexWidget>
    </FlexWidget>
  );
}
