import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedSwitch } from '@/components/themed-switch';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

interface SwitchRowProps {
  label: string;
  description?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export function SwitchRow({ label, description, value, onChange }: SwitchRowProps) {
  return (
    <Pressable
      style={styles.row}
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      aria-checked={value}
    >
      <View style={styles.texts}>
        <ThemedText type="medium">{label}</ThemedText>
        {!!description && (
          <ThemedText type="caption" themeColor="textSecondary">
            {description}
          </ThemedText>
        )}
      </View>
      <ThemedSwitch value={value} onValueChange={onChange} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
    paddingVertical: 4,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
});
