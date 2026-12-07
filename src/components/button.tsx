import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { Radius } from '@/constants/theme';
import { Theme, useTheme } from '@/hooks/use-theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
  disabled?: boolean;
}

function palette(theme: Theme, variant: NonNullable<ButtonProps['variant']>) {
  if (variant === 'primary') return { background: theme.primary, text: theme.onPrimary };
  if (variant === 'danger') return { background: theme.negativeSoft, text: theme.negative };
  return { background: theme.surfaceMuted, text: theme.text };
}

export function Button({ title, onPress, variant = 'primary', loading, disabled }: ButtonProps) {
  const theme = useTheme();
  const colors = palette(theme, variant);
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: colors.background },
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.text} />
      ) : (
        <Text
          style={[
            styles.text,
            { color: colors.text, fontFamily: theme.body(700), fontSize: 16 * theme.scale },
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.45,
  },
  text: {
    textAlign: 'center',
  },
});
