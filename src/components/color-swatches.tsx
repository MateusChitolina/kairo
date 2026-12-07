import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ColorPickerModal } from '@/components/color-picker-modal';
import { useTheme } from '@/hooks/use-theme';
import { readableOn } from '@/utils/color';

interface ColorSwatchesProps {
  colors: string[];
  value: string | null;
  onChange: (color: string) => void;
  labels?: Record<string, string>;
  // Ativa o círculo "Outra cor", que abre o seletor completo.
  customTitle?: string;
}

export function ColorSwatches({
  colors,
  value,
  onChange,
  labels,
  customTitle,
}: ColorSwatchesProps) {
  const theme = useTheme();
  const [pickerOpen, setPickerOpen] = useState(false);
  const isCustom = !!value && !colors.includes(value);

  return (
    <View style={styles.grid}>
      {colors.map((color) => {
        const selected = color === value;
        return (
          <Pressable
            key={color}
            accessibilityRole="button"
            accessibilityLabel={labels?.[color] ? `Cor ${labels[color]}` : `Cor ${color}`}
            aria-selected={selected}
            onPress={() => onChange(color)}
            style={[
              styles.swatch,
              { backgroundColor: color, borderColor: selected ? theme.text : theme.border },
              selected && styles.selected,
            ]}
          >
            {selected && <Ionicons name="checkmark" size={18} color={readableOn(color)} />}
          </Pressable>
        );
      })}
      {!!customTitle && (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Outra cor"
            onPress={() => setPickerOpen(true)}
            style={[
              styles.swatch,
              {
                backgroundColor: isCustom ? value! : theme.surface,
                borderColor: isCustom ? theme.text : theme.border,
              },
              isCustom && styles.selected,
            ]}
          >
            <Ionicons
              name={isCustom ? 'checkmark' : 'color-palette-outline'}
              size={18}
              color={isCustom ? readableOn(value!) : theme.text}
            />
          </Pressable>
          <ColorPickerModal
            visible={pickerOpen}
            title={customTitle}
            initial={value ?? colors[0]}
            swatches={[]}
            onCancel={() => setPickerOpen(false)}
            onApply={(color) => {
              setPickerOpen(false);
              onChange(color);
            }}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  swatch: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: {
    borderWidth: 3,
  },
});
