import DateTimePicker from '@react-native-community/datetimepicker';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';

import { inputStyle } from '@/components/field';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { combineDateAndTime, formatDateBR, fromDateKey, timeOfDay, toDateKey } from '@/utils/date';

interface PickerFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

// Data em 'AAAA-MM-DD'. No iOS o picker compacto abre ao toque; no Android é um
// diálogo montado sob demanda.
export function DateField({ label, value, onChange }: PickerFieldProps) {
  return (
    <NativePicker
      label={label}
      mode="date"
      display={formatDateBR(value)}
      pickerValue={fromDateKey(value)}
      onPick={(date) => onChange(toDateKey(date))}
    />
  );
}

// Horário em 'HH:mm'.
export function TimeField({ label, value, onChange }: PickerFieldProps) {
  return (
    <NativePicker
      label={label}
      mode="time"
      display={value}
      pickerValue={combineDateAndTime('2000-01-01', value)}
      onPick={(date) => onChange(timeOfDay(date))}
    />
  );
}

function NativePicker({
  label,
  mode,
  display,
  pickerValue,
  onPick,
}: {
  label: string;
  mode: 'date' | 'time';
  display: string;
  pickerValue: Date;
  onPick: (date: Date) => void;
}) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  function handleChange(_event: unknown, selected?: Date) {
    setOpen(false);
    if (selected) onPick(selected);
  }

  if (Platform.OS === 'ios') {
    return (
      <DateTimePicker
        accessibilityLabel={label}
        value={pickerValue}
        mode={mode}
        display="compact"
        locale="pt-BR"
        themeVariant={theme.isDark ? 'dark' : 'light'}
        accentColor={theme.primary}
        onChange={handleChange}
        style={styles.iosPicker}
      />
    );
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        style={[inputStyle(theme), styles.input]}
        onPress={() => setOpen(true)}
      >
        <ThemedText>{display}</ThemedText>
        <Ionicons
          name={mode === 'date' ? 'calendar-outline' : 'time-outline'}
          size={18}
          color={theme.textSecondary}
        />
      </Pressable>
      {open && (
        <DateTimePicker
          value={pickerValue}
          mode={mode}
          is24Hour
          display="default"
          onChange={handleChange}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  iosPicker: {
    alignSelf: 'flex-start',
  },
});
