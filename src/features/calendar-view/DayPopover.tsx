import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { IconButton } from '@/components/icon-button';
import { OccurrenceRow } from '@/components/occurrence-row';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { openNewEvent, openOccurrence } from '@/features/events/navigation';
import { DisplayOccurrence } from '@/features/events/occurrences';
import { useTheme } from '@/hooks/use-theme';
import { longDayLabel } from '@/utils/date';

// No computador, clicar num dia (ou em "Mais N") abre a lista completa do dia.
export function DayPopover({
  day,
  occurrences,
  onClose,
}: {
  day: string | null;
  occurrences: DisplayOccurrence[];
  onClose: () => void;
}) {
  const theme = useTheme();
  return (
    <Modal visible={!!day} transparent animationType="fade" onRequestClose={onClose}>
      {!!day && (
        <View style={styles.backdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityLabel="Fechar"
          />
          <View
            style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={styles.header}>
              <ThemedText type="subtitle" style={styles.title}>
                {longDayLabel(day).charAt(0).toUpperCase() + longDayLabel(day).slice(1)}
              </ThemedText>
              <IconButton icon="close" label="Fechar" onPress={onClose} />
            </View>
            <ScrollView contentContainerStyle={styles.list}>
              {occurrences.length === 0 ? (
                <ThemedText themeColor="textMuted">Nada marcado para este dia.</ThemedText>
              ) : (
                occurrences.map((occurrence) => (
                  <OccurrenceRow
                    key={occurrence.key}
                    occurrence={occurrence}
                    day={day}
                    onPress={
                      occurrence.isHoliday
                        ? undefined
                        : () => {
                            onClose();
                            openOccurrence(occurrence);
                          }
                    }
                  />
                ))
              )}
            </ScrollView>
            <Button
              title="Criar compromisso neste dia"
              onPress={() => {
                onClose();
                openNewEvent(day);
              }}
            />
          </View>
        </View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  card: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '80%',
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    flex: 1,
  },
  list: {
    gap: Spacing.two,
  },
});
