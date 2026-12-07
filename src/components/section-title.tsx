import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';

export function SectionTitle({ children }: { children: string }) {
  return (
    <ThemedText type="caption" themeColor="textSecondary" style={styles.title}>
      {children.toUpperCase()}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  title: {
    letterSpacing: 0.8,
    marginTop: 8,
    marginLeft: 4,
  },
});
