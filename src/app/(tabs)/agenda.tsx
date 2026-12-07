import { useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Fab } from '@/components/fab';
import { OccurrenceRow } from '@/components/occurrence-row';
import { PillButton } from '@/components/pill-button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { capitalize } from '@/features/calendar-view/CalendarView';
import { groupByDay } from '@/features/events/expand';
import { openNewEvent, openOccurrence } from '@/features/events/navigation';
import { DisplayOccurrence } from '@/features/events/occurrences';
import { useOccurrences } from '@/features/events/useOccurrences';
import { useSelectedDate } from '@/features/navigation/SelectedDateProvider';
import { useIsDesktop } from '@/hooks/use-is-desktop';
import { useTheme } from '@/hooks/use-theme';
import { addDays, dateKeyParts, MONTH_NAMES, todayKey, weekdayName } from '@/utils/date';

const PAGE_DAYS = 60;

type Section = { day: string; data: DisplayOccurrence[] };

export default function AgendaScreen() {
  const theme = useTheme();
  const desktop = useIsDesktop();
  const { selectedDate, goToday } = useSelectedDate();
  const [days, setDays] = useState(PAGE_DAYS);
  const end = addDays(selectedDate, days - 1);
  const { occurrences, loading, error } = useOccurrences(selectedDate, end);
  const today = todayKey();

  const allDays = Array.from({ length: days }, (_, index) => addDays(selectedDate, index));
  const byDay = groupByDay(occurrences, allDays);
  const sections: Section[] = allDays
    .map((day) => ({ day, data: byDay.get(day) ?? [] }))
    .filter((section) => section.data.length > 0);

  return (
    <View style={[styles.flex, { backgroundColor: theme.background }]}>
      {!desktop && (
        <SafeAreaView edges={['top']}>
          <View style={styles.header}>
            <ThemedText type="display" style={styles.flex}>
              Agenda
            </ThemedText>
            {selectedDate !== today && <PillButton label="Hoje" onPress={goToday} />}
          </View>
        </SafeAreaView>
      )}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.key}
        stickySectionHeadersEnabled
        contentContainerStyle={[styles.list, desktop && styles.desktopList]}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (!loading && days < 730) setDays((current) => current + PAGE_DAYS);
        }}
        renderSectionHeader={({ section }) => (
          <DayHeader day={section.day} isToday={section.day === today} />
        )}
        renderItem={({ item, section }) => (
          <View style={styles.item}>
            <OccurrenceRow
              occurrence={item}
              day={section.day}
              onPress={item.isHoliday ? undefined : () => openOccurrence(item)}
            />
          </View>
        )}
        ListEmptyComponent={
          loading ? undefined : (
            <View style={styles.empty}>
              <ThemedText type="subtitle">Nada pela frente</ThemedText>
              <ThemedText themeColor="textSecondary">
                {error || `Nenhum compromisso nos próximos ${days} dias.`}
              </ThemedText>
            </View>
          )
        }
      />
      {!desktop && <Fab label="Novo compromisso" onPress={() => openNewEvent(selectedDate)} />}
    </View>
  );
}

function DayHeader({ day, isToday }: { day: string; isToday: boolean }) {
  const theme = useTheme();
  const { day: number, month, year } = dateKeyParts(day);
  const showYear = year !== dateKeyParts(todayKey()).year;
  return (
    <View style={[styles.dayHeader, { backgroundColor: theme.background }]}>
      <View style={[styles.dayBadge, isToday && { backgroundColor: theme.primary }]}>
        <ThemedText
          type="subtitle"
          style={{
            color: isToday ? theme.onPrimary : theme.text,
            fontFamily: theme.heading(theme.settings.day_number_weight),
            fontVariant: ['lining-nums'],
          }}
        >
          {number}
        </ThemedText>
      </View>
      <View>
        <ThemedText type="bold">{isToday ? 'Hoje' : capitalize(weekdayName(day))}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {`${MONTH_NAMES[month - 1]}${showYear ? ` de ${year}` : ''}`}
        </ThemedText>
      </View>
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
    paddingBottom: Spacing.two,
  },
  list: {
    paddingHorizontal: Spacing.three,
    paddingBottom: 120,
  },
  desktopList: {
    width: '100%',
    maxWidth: 820,
    alignSelf: 'center',
    paddingTop: Spacing.three,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
  },
  dayBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  item: {
    paddingLeft: 44 + Spacing.three,
    paddingBottom: Spacing.two,
  },
  empty: {
    paddingTop: Spacing.five,
    gap: Spacing.two,
    alignItems: 'center',
  },
});
