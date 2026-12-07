import Ionicons from '@expo/vector-icons/Ionicons';
import { ComponentProps } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface PillButtonProps {
  label: string;
  onPress: () => void;
  icon?: ComponentProps<typeof Ionicons>['name'];
  tone?: 'neutral' | 'primary';
  accessibilityLabel?: string;
}

export function PillButton({
  label,
  onPress,
  icon,
  tone = 'neutral',
  accessibilityLabel,
}: PillButtonProps) {
  const theme = useTheme();
  const color = tone === 'primary' ? theme.onPrimary : theme.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        {
          backgroundColor: tone === 'primary' ? theme.primary : 'transparent',
          borderColor: tone === 'primary' ? theme.primary : theme.border,
        },
        pressed && styles.pressed,
      ]}
    >
      {icon && <Ionicons name={icon} size={18} color={color} />}
      {!!label && (
        <ThemedText type="smallBold" style={{ color }}>
          {label}
        </ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: 16,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.75,
  },
});
