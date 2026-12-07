import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius } from '@/constants/theme';
import { DisplayOccurrence } from '@/features/events/occurrences';
import { fitWeek, layoutWeek, WeekItem } from '@/features/events/layout';
import { Theme, useTheme } from '@/hooks/use-theme';
import { readableOn, withAlpha } from '@/utils/color';
import { dateKeyParts, formatTime, monthShort, todayKey, weekdayHeaders } from '@/utils/date';

export type GridVariant = 'mobile' | 'desktop';

interface CalendarGridProps {
  weeks: string[][];
  occurrences: DisplayOccurrence[];
  height: number;
  variant: GridVariant;
  // Mês exibido: dias de fora ficam esmaecidos. Sem mês (2 semanas), nada esmaece.
  month?: number;
  selectedDate?: string;
  onPressDay: (day: string) => void;
  onPressOccurrence?: (occurrence: DisplayOccurrence) => void;
  onPressMore?: (day: string) => void;
}

const METRICS = {
  mobile: { number: 26, lane: 17, chip: 15, font: 10.5 },
  desktop: { number: 30, lane: 22, chip: 20, font: 12 },
};

export function WeekdayHeader({ variant }: { variant: GridVariant }) {
  const theme = useTheme();
  const labels = weekdayHeaders(
    theme.settings.week_starts_on,
    variant === 'mobile' ? 'letter' : 'short',
  );
  return (
    <View style={styles.weekdays}>
      {labels.map((label, index) => (
        <Text
          key={index}
          style={[
            styles.weekday,
            { color: theme.textSecondary, fontFamily: theme.body(500), fontSize: 11 * theme.scale },
          ]}
        >
          {label}
        </Text>
      ))}
    </View>
  );
}

export function CalendarGrid({
  weeks,
  occurrences,
  height,
  variant,
  month,
  selectedDate,
  onPressDay,
  onPressOccurrence,
  onPressMore,
}: CalendarGridProps) {
  const theme = useTheme();
  const rowHeight = height / weeks.length;
  const metrics = METRICS[variant];
  const maxLanes = Math.max(0, Math.floor((rowHeight - metrics.number - 4) / metrics.lane));
  const today = todayKey();

  return (
    <View testID="calendar-grid" style={{ height }}>
      {weeks.map((days, rowIndex) => {
        const fitted = fitWeek(layoutWeek(days, occurrences), days.length, maxLanes);
        return (
          <View
            key={days[0]}
            style={[
              styles.row,
              { height: rowHeight, borderColor: theme.border },
              rowIndex === 0 && styles.firstRow,
            ]}
          >
            {days.map((day, col) => (
              <DayCell
                key={day}
                day={day}
                col={col}
                theme={theme}
                variant={variant}
                isToday={day === today}
                isSelected={day === selectedDate}
                outside={month !== undefined && dateKeyParts(day).month !== month}
                showMonth={
                  variant === 'desktop' &&
                  (dateKeyParts(day).day === 1 ||
                    (rowIndex === 0 && col === 0 && month === undefined))
                }
                onPress={() => onPressDay(day)}
              />
            ))}
            {fitted.items.map((item) => (
              <Chip
                key={`${item.occurrence.key}:${days[0]}`}
                item={item}
                theme={theme}
                variant={variant}
                columns={days.length}
                onPress={onPressOccurrence}
              />
            ))}
            {days.map((day, col) =>
              fitted.hiddenPerDay[col] > 0 ? (
                <More
                  key={`more:${day}`}
                  day={day}
                  col={col}
                  columns={days.length}
                  hidden={fitted.hiddenPerDay[col]}
                  top={metrics.number + laneCount(fitted.items, col) * metrics.lane}
                  theme={theme}
                  variant={variant}
                  onPress={onPressMore ? () => onPressMore(day) : undefined}
                />
              ) : null,
            )}
          </View>
        );
      })}
    </View>
  );
}

function laneCount(items: WeekItem<DisplayOccurrence>[], col: number): number {
  return items
    .filter((item) => item.startCol <= col && item.endCol >= col)
    .reduce((max, item) => Math.max(max, item.lane + 1), 0);
}

function DayCell({
  day,
  col,
  theme,
  variant,
  isToday,
  isSelected,
  outside,
  showMonth,
  onPress,
}: {
  day: string;
  col: number;
  theme: Theme;
  variant: GridVariant;
  isToday: boolean;
  isSelected: boolean;
  outside: boolean;
  showMonth: boolean;
  onPress: () => void;
}) {
  const metrics = METRICS[variant];
  const { day: dayNumber, month } = dateKeyParts(day);
  const label = showMonth ? `${dayNumber} ${monthShort(month)}.` : String(dayNumber);
  const numberColor = isToday ? theme.onPrimary : outside ? theme.textMuted : theme.text;
  const circle = variant === 'mobile' ? 22 : 26;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Dia ${day}`}
      aria-selected={isSelected}
      onPress={onPress}
      style={({ pressed }) => [
        styles.cell,
        {
          borderColor: theme.border,
          borderLeftWidth: col === 0 ? 0 : StyleSheet.hairlineWidth,
          backgroundColor:
            isSelected && variant === 'mobile' ? withAlpha(theme.primary, 0.1) : 'transparent',
        },
        pressed && { backgroundColor: theme.surfaceMuted },
      ]}
    >
      <View style={[styles.numberRow, { height: metrics.number }]}>
        <View
          style={[
            styles.numberBubble,
            // Borda sempre presente (transparente quando não selecionado): no Android,
            // borda adicionada depois numa view já desenhada perde o arredondamento.
            {
              minWidth: circle,
              height: circle,
              borderRadius: circle / 2,
              borderWidth: 1.5,
              borderColor: isSelected && !isToday ? theme.primary : 'transparent',
            },
            isToday && { backgroundColor: theme.primary },
          ]}
        >
          <Text
            style={{
              color: numberColor,
              fontFamily: theme.heading(theme.settings.day_number_weight),
              fontSize: (variant === 'mobile' ? 14 : 15) * theme.scale,
              fontVariant: ['lining-nums'],
              paddingHorizontal: showMonth ? 6 : 0,
            }}
          >
            {label}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

// Fica fora da célula do dia: botão dentro de botão não é permitido na web.
function More({
  day,
  col,
  columns,
  hidden,
  top,
  theme,
  variant,
  onPress,
}: {
  day: string;
  col: number;
  columns: number;
  hidden: number;
  top: number;
  theme: Theme;
  variant: GridVariant;
  onPress?: () => void;
}) {
  const metrics = METRICS[variant];
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`Mais ${hidden} em ${day}`}
      disabled={!onPress}
      onPress={onPress}
      pointerEvents={onPress ? 'auto' : 'none'}
      style={[
        styles.more,
        {
          top,
          height: metrics.chip,
          left: `${(col / columns) * 100}%`,
          width: `${100 / columns}%`,
        },
      ]}
    >
      <Text
        numberOfLines={1}
        style={{
          color: theme.textSecondary,
          fontFamily: theme.body(700),
          fontSize: metrics.font * theme.scale,
        }}
      >
        {variant === 'mobile' ? `+${hidden}` : `Mais ${hidden}`}
      </Text>
    </Pressable>
  );
}

function Chip({
  item,
  theme,
  variant,
  columns,
  onPress,
}: {
  item: WeekItem<DisplayOccurrence>;
  theme: Theme;
  variant: GridVariant;
  columns: number;
  onPress?: (occurrence: DisplayOccurrence) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const metrics = METRICS[variant];
  const { occurrence } = item;
  const span = item.endCol - item.startCol + 1;
  const filled = variant === 'mobile' || item.isBlock;
  const textColor = filled ? readableOn(occurrence.color) : theme.text;
  const time =
    !occurrence.allDay && !item.isBlock && occurrence.startsAt && variant === 'desktop'
      ? `${formatTime(occurrence.startsAt, theme.settings.time_format)} `
      : '';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={occurrence.title}
      disabled={!onPress}
      onPress={() => onPress?.(occurrence)}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      pointerEvents={onPress ? 'auto' : 'none'}
      style={[
        styles.chip,
        {
          top: METRICS[variant].number + item.lane * metrics.lane,
          height: metrics.chip,
          left: `${(item.startCol / columns) * 100}%`,
          width: `${(span / columns) * 100}%`,
          paddingHorizontal: 2,
        },
      ]}
    >
      <View
        style={[
          styles.chipInner,
          {
            backgroundColor: filled
              ? occurrence.color
              : hovered
                ? theme.surfaceMuted
                : 'transparent',
            borderTopLeftRadius: item.continuesBefore ? 0 : Radius.xs,
            borderBottomLeftRadius: item.continuesBefore ? 0 : Radius.xs,
            borderTopRightRadius: item.continuesAfter ? 0 : Radius.xs,
            borderBottomRightRadius: item.continuesAfter ? 0 : Radius.xs,
            paddingHorizontal: variant === 'mobile' ? 3 : 6,
          },
        ]}
      >
        {!filled && <View style={[styles.dot, { backgroundColor: occurrence.color }]} />}
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            color: textColor,
            fontFamily: theme.body(500),
            fontSize: metrics.font * theme.scale,
            lineHeight: metrics.chip,
          }}
        >
          {time}
          {occurrence.title}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  weekdays: {
    flexDirection: 'row',
    paddingVertical: 6,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  firstRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  cell: {
    flex: 1,
    overflow: 'hidden',
  },
  numberRow: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberBubble: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  more: {
    position: 'absolute',
    paddingHorizontal: 6,
    justifyContent: 'center',
  },
  chip: {
    position: 'absolute',
  },
  chipInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    overflow: 'hidden',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
});
