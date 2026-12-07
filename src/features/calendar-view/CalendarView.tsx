import { useState } from 'react';
import { PanResponder, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CalendarGrid, WeekdayHeader } from '@/components/calendar-grid';
import { Fab } from '@/components/fab';
import { IconButton } from '@/components/icon-button';
import { OccurrenceRow } from '@/components/occurrence-row';
import { PillButton } from '@/components/pill-button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { DayPopover } from '@/features/calendar-view/DayPopover';
import { openNewEvent, openOccurrence } from '@/features/events/navigation';
import { occurrencesOnDay } from '@/features/events/expand';
import { DisplayOccurrence } from '@/features/events/occurrences';
import { useOccurrences } from '@/features/events/useOccurrences';
import { periodTitle, periodWeeks } from '@/features/navigation/period';
import { useSelectedDate } from '@/features/navigation/SelectedDateProvider';
import { useIsDesktop } from '@/hooks/use-is-desktop';
import { useTheme } from '@/hooks/use-theme';
import { dateKeyParts, longDayLabel, MONTH_NAMES, todayKey } from '@/utils/date';

type GridMode = 'month' | 'fortnight';

export function CalendarView({ mode }: { mode: GridMode }) {
  const desktop = useIsDesktop();
  const theme = useTheme();
  const { selectedDate, setSelectedDate, step } = useSelectedDate();
  const weeks = periodWeeks(mode, selectedDate, theme.settings.week_starts_on);
  const rangeStart = weeks[0][0];
  const rangeEnd = weeks[weeks.length - 1][6];
  const { occurrences, error } = useOccurrences(rangeStart, rangeEnd);
  const [area, setArea] = useState(0);
  const [popoverDay, setPopoverDay] = useState<string | null>(null);
  const month = mode === 'month' ? dateKeyParts(selectedDate).month : undefined;

  // step só usa atualização funcional do estado, então a primeira versão serve sempre.
  const [swipe] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_event, gesture) =>
        Math.abs(gesture.dx) > 14 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5,
      onPanResponderRelease: (_event, gesture) => {
        if (gesture.dx < -50) step(mode, 1);
        else if (gesture.dx > 50) step(mode, -1);
      },
    }),
  );

  if (desktop) {
    return (
      <View style={[styles.flex, { backgroundColor: theme.background }]}>
        <WeekdayHeader variant="desktop" />
        <View style={styles.flex} onLayout={(event) => setArea(event.nativeEvent.layout.height)}>
          {area > 0 && (
            <CalendarGrid
              weeks={weeks}
              occurrences={occurrences}
              height={area}
              variant="desktop"
              month={month}
              selectedDate={selectedDate}
              onPressDay={(day) => {
                setSelectedDate(day);
                setPopoverDay(day);
              }}
              onPressOccurrence={openOccurrence}
              onPressMore={setPopoverDay}
            />
          )}
        </View>
        <DayPopover
          day={popoverDay}
          occurrences={popoverDay ? occurrencesOnDay(occurrences, popoverDay) : []}
          onClose={() => setPopoverDay(null)}
        />
      </View>
    );
  }

  const gridHeight =
    mode === 'month'
      ? Math.min(area - 140, Math.max(6 * 64, area * 0.62))
      : Math.min(area - 140, Math.max(2 * 150, area * 0.58));
  const dayItems = occurrencesOnDay(occurrences, selectedDate);

  return (
    <View style={[styles.flex, { backgroundColor: theme.background }]}>
      <SafeAreaView edges={['top']}>
        <MobileHeader mode={mode} />
      </SafeAreaView>
      <WeekdayHeader variant="mobile" />
      <View style={styles.flex} onLayout={(event) => setArea(event.nativeEvent.layout.height)}>
        {area > 0 && (
          <>
            <View {...swipe.panHandlers}>
              <CalendarGrid
                weeks={weeks}
                occurrences={occurrences}
                height={gridHeight}
                variant="mobile"
                month={month}
                selectedDate={selectedDate}
                onPressDay={setSelectedDate}
              />
            </View>
            <ScrollView style={styles.flex} contentContainerStyle={styles.dayList}>
              <ThemedText type="subtitle" style={styles.dayTitle}>
                {capitalize(longDayLabel(selectedDate))}
              </ThemedText>
              {!!error && <ThemedText themeColor="negative">{error}</ThemedText>}
              {dayItems.length === 0 ? (
                <ThemedText themeColor="textMuted">Nada marcado para este dia.</ThemedText>
              ) : (
                dayItems.map((occurrence: DisplayOccurrence) => (
                  <OccurrenceRow
                    key={occurrence.key}
                    occurrence={occurrence}
                    day={selectedDate}
                    onPress={occurrence.isHoliday ? undefined : () => openOccurrence(occurrence)}
                  />
                ))
              )}
            </ScrollView>
          </>
        )}
      </View>
      <Fab label="Novo compromisso" onPress={() => openNewEvent(selectedDate)} />
    </View>
  );
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function MobileHeader({ mode }: { mode: GridMode }) {
  const theme = useTheme();
  const { selectedDate, goToday, step } = useSelectedDate();
  const { year, month } = dateKeyParts(selectedDate);
  const isCurrent =
    mode === 'month'
      ? selectedDate.slice(0, 7) === todayKey().slice(0, 7)
      : selectedDate === todayKey();

  return (
    <View style={styles.header}>
      <View style={styles.headerTitle}>
        {mode === 'month' ? (
          <View style={styles.monthTitle}>
            <ThemedText type="display" numberOfLines={1}>
              {MONTH_NAMES[month - 1]}
            </ThemedText>
            <ThemedText type="subtitle" themeColor="textMuted">
              {year}
            </ThemedText>
          </View>
        ) : (
          <ThemedText type="subtitle" numberOfLines={2}>
            {periodTitle(mode, selectedDate, theme.settings.week_starts_on)}
          </ThemedText>
        )}
      </View>
      {!isCurrent && <PillButton label="Hoje" onPress={goToday} />}
      <IconButton icon="chevron-back" label="Anterior" onPress={() => step(mode, -1)} />
      <IconButton icon="chevron-forward" label="Próximo" onPress={() => step(mode, 1)} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.one,
    gap: Spacing.one,
  },
  headerTitle: {
    flex: 1,
  },
  monthTitle: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.two,
  },
  dayList: {
    padding: Spacing.three,
    paddingBottom: 110,
    gap: Spacing.two,
  },
  dayTitle: {
    marginBottom: Spacing.one,
  },
});
