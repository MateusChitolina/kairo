import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type Choice<T extends string> = { value: T; label: string; destructive?: boolean };

interface ChoiceSheetProps<T extends string> {
  visible: boolean;
  title: string;
  message?: string;
  choices: Choice<T>[];
  onChoose: (value: T) => void;
  onCancel: () => void;
}

// Escolha com mais de duas opções ("Só este", "Este e os seguintes", "Todos"), que o
// Alert não cobre no navegador.
export function ChoiceSheet<T extends string>({
  visible,
  title,
  message,
  choices,
  onChoose,
  onCancel,
}: ChoiceSheetProps<T>) {
  const theme = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} accessibilityLabel="Fechar" />
        <View
          accessibilityRole="menu"
          style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <ThemedText type="subtitle">{title}</ThemedText>
          {!!message && <ThemedText themeColor="textSecondary">{message}</ThemedText>}
          <View style={styles.options}>
            {choices.map((choice) => (
              <Pressable
                key={choice.value}
                accessibilityRole="button"
                accessibilityLabel={choice.label}
                onPress={() => onChoose(choice.value)}
                style={({ pressed }) => [
                  styles.option,
                  { backgroundColor: pressed ? theme.surfaceMuted : theme.background },
                ]}
              >
                <ThemedText type="medium" themeColor={choice.destructive ? 'negative' : 'text'}>
                  {choice.label}
                </ThemedText>
              </Pressable>
            ))}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancelar"
              onPress={onCancel}
              style={styles.cancel}
            >
              <ThemedText type="medium" themeColor="textSecondary">
                Cancelar
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.three,
  },
  sheet: {
    width: '100%',
    maxWidth: 420,
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  options: {
    marginTop: Spacing.two,
    gap: Spacing.two,
  },
  option: {
    paddingVertical: 14,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.md,
  },
  cancel: {
    paddingVertical: 12,
    alignItems: 'center',
  },
});
