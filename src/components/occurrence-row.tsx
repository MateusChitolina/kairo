import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { DisplayOccurrence } from '@/features/events/occurrences';
import { useTheme } from '@/hooks/use-theme';
import { formatTime } from '@/utils/date';

// Linha de um compromisso nas listas (dia selecionado, Agenda, "Mais N").
export function OccurrenceRow({
  occurrence,
  day,
  onPress,
}: {
  occurrence: DisplayOccurrence;
  day: string;
  onPress?: () => void;
}) {
  const theme = useTheme();
  const format = theme.settings.time_format;
  let when: string;
  if (occurrence.allDay) when = 'Dia inteiro';
  else if (occurrence.startDate < day && occurrence.endDate > day) when = 'Dia inteiro';
  else if (occurrence.startDate < day) when = `até ${formatTime(occurrence.endsAt!, format)}`;
  else if (occurrence.endDate > day) when = `${formatTime(occurrence.startsAt!, format)}`;
  else
    when = `${formatTime(occurrence.startsAt!, format)} – ${formatTime(occurrence.endsAt!, format)}`;

  const detail = [occurrence.location, occurrence.calendarName].filter(Boolean).join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={occurrence.title}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? theme.surfaceMuted : theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={[styles.bar, { backgroundColor: occurrence.color }]} />
      <View style={styles.info}>
        <ThemedText type="bold" numberOfLines={2}>
          {occurrence.title}
        </ThemedText>
        <View style={styles.meta}>
          <ThemedText type="caption" themeColor="textSecondary">
            {when}
          </ThemedText>
          {occurrence.isRecurring && (
            <Ionicons name="repeat" size={12} color={theme.textSecondary} />
          )}
        </View>
        {!!detail && (
          <ThemedText type="caption" themeColor="textMuted" numberOfLines={1}>
            {detail}
          </ThemedText>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  bar: {
    width: 5,
  },
  info: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: Spacing.three,
    gap: 2,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
