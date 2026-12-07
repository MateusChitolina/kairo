import { Pressable, StyleSheet, View } from 'react-native';

import { Field } from '@/components/field';
import { ThemedText } from '@/components/themed-text';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface Option<T extends string | number> {
  value: T;
  label: string;
  color?: string;
}

interface OptionPickerProps<T extends string | number> {
  label: string;
  options: Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  error?: string;
  hint?: string;
}

// Chips de seleção única (quebram linha em vez de rolar, para todas ficarem visíveis).
export function OptionPicker<T extends string | number>({
  label,
  options,
  value,
  onChange,
  error,
  hint,
}: OptionPickerProps<T>) {
  return (
    <Field label={label} error={error} hint={hint}>
      <ChipGroup options={options} selected={value === null ? [] : [value]} onToggle={onChange} />
    </Field>
  );
}

export function ChipGroup<T extends string | number>({
  options,
  selected,
  onToggle,
}: {
  options: Option<T>[];
  selected: T[];
  onToggle: (value: T) => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      {options.map((option) => {
        const isSelected = selected.includes(option.value);
        return (
          <Pressable
            key={String(option.value)}
            accessibilityRole="button"
            accessibilityLabel={option.label}
            aria-selected={isSelected}
            onPress={() => onToggle(option.value)}
            style={[
              styles.chip,
              {
                backgroundColor: isSelected ? theme.primarySoft : theme.surface,
                borderColor: isSelected ? theme.primary : theme.border,
              },
            ]}
          >
            {!!option.color && <View style={[styles.dot, { backgroundColor: option.color }]} />}
            <ThemedText type={isSelected ? 'smallBold' : 'small'}>{option.label}</ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
