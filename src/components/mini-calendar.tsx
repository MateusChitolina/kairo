import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/icon-button';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import {
  addMonthsClamped,
  dateKeyParts,
  monthGrid,
  monthLabel,
  todayKey,
  weekdayHeaders,
} from '@/utils/date';

export function MiniCalendar({
  selectedDate,
  onSelect,
}: {
  selectedDate: string;
  onSelect: (day: string) => void;
}) {
  const theme = useTheme();
  const [anchor, setAnchor] = useState(selectedDate.slice(0, 7) + '-01');
  const [lastSelected, setLastSelected] = useState(selectedDate);
  if (lastSelected !== selectedDate) {
    setLastSelected(selectedDate);
    setAnchor(selectedDate.slice(0, 7) + '-01');
  }
  const { year, month } = dateKeyParts(anchor);
  const days = monthGrid(year, month, theme.settings.week_starts_on);
  const today = todayKey();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="smallBold" style={styles.title}>
          {monthLabel(year, month)}
        </ThemedText>
        <IconButton
          icon="chevron-back"
          size={16}
          label="Mês anterior"
          onPress={() => setAnchor(addMonthsClamped(anchor, -1))}
        />
        <IconButton
          icon="chevron-forward"
          size={16}
          label="Próximo mês"
          onPress={() => setAnchor(addMonthsClamped(anchor, 1))}
        />
      </View>
      <View style={styles.grid}>
        {weekdayHeaders(theme.settings.week_starts_on, 'letter').map((label, index) => (
          <Text
            key={`h${index}`}
            style={[
              styles.cell,
              styles.cellText,
              { color: theme.textMuted, fontFamily: theme.body(500) },
            ]}
          >
            {label}
          </Text>
        ))}
        {days.map((day) => {
          const isToday = day === today;
          const isSelected = day === selectedDate;
          const outside = dateKeyParts(day).month !== month;
          return (
            <Pressable
              key={day}
              accessibilityRole="button"
              accessibilityLabel={`Ir para ${day}`}
              onPress={() => onSelect(day)}
              style={styles.cell}
            >
              <View
                style={[
                  styles.dot,
                  isToday && { backgroundColor: theme.primary },
                  isSelected && !isToday && { backgroundColor: theme.primarySoft },
                ]}
              >
                <Text
                  style={[
                    styles.cellText,
                    {
                      color: isToday ? theme.onPrimary : outside ? theme.textMuted : theme.text,
                      fontFamily: theme.body(isToday || isSelected ? 700 : 400),
                    },
                  ]}
                >
                  {dateKeyParts(day).day}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: {
    fontSize: 11,
    textAlign: 'center',
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
