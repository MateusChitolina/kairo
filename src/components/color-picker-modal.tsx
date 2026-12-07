import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { ColorSwatches } from '@/components/color-swatches';
import { inputStyle } from '@/components/field';
import { GradientSlider } from '@/components/gradient-slider';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { hexToHsl, HSL, hslToHex, normalizeHex, readableOn } from '@/utils/color';

interface ColorPickerModalProps {
  visible: boolean;
  title: string;
  initial: string;
  swatches: string[];
  onCancel: () => void;
  onApply: (color: string) => void;
}

export function ColorPickerModal({
  visible,
  title,
  initial,
  swatches,
  onCancel,
  onApply,
}: ColorPickerModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      {visible && (
        <PickerBody
          title={title}
          initial={initial}
          swatches={swatches}
          onCancel={onCancel}
          onApply={onApply}
        />
      )}
    </Modal>
  );
}

function PickerBody({
  title,
  initial,
  swatches,
  onCancel,
  onApply,
}: Omit<ColorPickerModalProps, 'visible'>) {
  const theme = useTheme();
  const [hsl, setHsl] = useState<HSL>(() => hexToHsl(initial));
  const [hexText, setHexText] = useState(initial);
  const color = hslToHex(hsl);

  function setFromHex(hex: string) {
    setHsl(hexToHsl(hex));
    setHexText(hex);
  }

  function updateHsl(patch: Partial<HSL>) {
    const next = { ...hsl, ...patch };
    setHsl(next);
    setHexText(hslToHex(next));
  }

  // A faixa de matiz mostra as cores vivas mesmo com a cor atual escura, clara ou cinza.
  const hueStops = [0, 60, 120, 180, 240, 300, 360].map((h) =>
    hslToHex({ h, s: Math.max(hsl.s, 55), l: Math.min(Math.max(hsl.l, 40), 60) }),
  );
  const satStops = [
    hslToHex({ h: hsl.h, s: 0, l: hsl.l }),
    hslToHex({ h: hsl.h, s: 100, l: hsl.l }),
  ];
  const lightStops = ['#000000', hslToHex({ h: hsl.h, s: hsl.s, l: 50 }), '#FFFFFF'];

  return (
    <View style={styles.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} accessibilityLabel="Fechar" />
      <View style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ThemedText type="subtitle">{title}</ThemedText>
          <View style={[styles.preview, { backgroundColor: color, borderColor: theme.border }]}>
            <ThemedText type="bold" style={{ color: readableOn(color) }}>
              {color}
            </ThemedText>
          </View>
          {swatches.length > 0 && (
            <ColorSwatches colors={swatches} value={color} onChange={setFromHex} />
          )}
          <View style={styles.sliderBlock}>
            <ThemedText type="caption" themeColor="textSecondary">
              MATIZ
            </ThemedText>
            <GradientSlider
              label="Matiz"
              stops={hueStops}
              value={hsl.h / 360}
              onChange={(v) => updateHsl({ h: v * 360 })}
            />
          </View>
          <View style={styles.sliderBlock}>
            <ThemedText type="caption" themeColor="textSecondary">
              SATURAÇÃO
            </ThemedText>
            <GradientSlider
              label="Saturação"
              stops={satStops}
              value={hsl.s / 100}
              onChange={(v) => updateHsl({ s: v * 100 })}
            />
          </View>
          <View style={styles.sliderBlock}>
            <ThemedText type="caption" themeColor="textSecondary">
              LUMINOSIDADE
            </ThemedText>
            <GradientSlider
              label="Luminosidade"
              stops={lightStops}
              value={hsl.l / 100}
              onChange={(v) => updateHsl({ l: v * 100 })}
            />
          </View>
          <View style={styles.sliderBlock}>
            <ThemedText type="caption" themeColor="textSecondary">
              CÓDIGO DA COR
            </ThemedText>
            <TextInput
              accessibilityLabel="Código da cor"
              value={hexText}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={7}
              onChangeText={(text) => {
                setHexText(text);
                const normalized = normalizeHex(text);
                if (normalized && text.replace('#', '').length === 6) setHsl(hexToHsl(normalized));
              }}
              style={inputStyle(theme)}
            />
          </View>
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button title="Cancelar" variant="secondary" onPress={onCancel} />
            </View>
            <View style={styles.action}>
              <Button title="Aplicar" onPress={() => onApply(color)} />
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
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
    maxWidth: 440,
    maxHeight: '92%',
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
  },
  content: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  preview: {
    height: 64,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderBlock: {
    gap: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  action: {
    flex: 1,
  },
});
