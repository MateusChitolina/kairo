import { ReactNode } from 'react';
import { StyleSheet, TextStyle, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius } from '@/constants/theme';
import { Theme } from '@/hooks/use-theme';

// Rótulo + conteúdo + erro, no mesmo formato para todos os campos dos formulários.
export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.container}>
      <ThemedText type="caption" themeColor="textSecondary" style={styles.label}>
        {label.toUpperCase()}
      </ThemedText>
      {children}
      {!!hint && (
        <ThemedText type="caption" themeColor="textMuted">
          {hint}
        </ThemedText>
      )}
      {!!error && (
        <ThemedText type="caption" themeColor="negative">
          {error}
        </ThemedText>
      )}
    </View>
  );
}

export function inputStyle(theme: Theme, hasError = false): TextStyle {
  return {
    minHeight: 50,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: hasError ? theme.negative : theme.border,
    backgroundColor: theme.surface,
    paddingHorizontal: 14,
    fontSize: 16 * theme.scale,
    fontFamily: theme.body(400),
    color: theme.text,
  };
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    letterSpacing: 0.6,
  },
});
