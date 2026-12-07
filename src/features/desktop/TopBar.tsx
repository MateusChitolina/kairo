import Ionicons from '@expo/vector-icons/Ionicons';
import { router, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { IconButton } from '@/components/icon-button';
import { PillButton } from '@/components/pill-button';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { periodTitle } from '@/features/navigation/period';
import { useSelectedDate, ViewMode } from '@/features/navigation/SelectedDateProvider';
import { useTheme } from '@/hooks/use-theme';

const VIEWS: { mode: ViewMode; label: string; href: '/' | '/fortnight' | '/agenda' }[] = [
  { mode: 'month', label: 'Mês', href: '/' },
  { mode: 'fortnight', label: '2 semanas', href: '/fortnight' },
  { mode: 'agenda', label: 'Agenda', href: '/agenda' },
];

export function currentMode(pathname: string): ViewMode | null {
  if (pathname === '/' || pathname === '') return 'month';
  if (pathname.startsWith('/fortnight')) return 'fortnight';
  if (pathname.startsWith('/agenda')) return 'agenda';
  return null;
}

export function TopBar({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  const theme = useTheme();
  const pathname = usePathname();
  const mode = currentMode(pathname);
  const { selectedDate, goToday, step } = useSelectedDate();

  return (
    <View style={[styles.bar, { borderColor: theme.border, backgroundColor: theme.background }]}>
      <IconButton
        icon="menu"
        label="Mostrar ou ocultar a barra lateral"
        onPress={onToggleSidebar}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Kairo"
        onPress={() => router.navigate('/')}
        style={styles.brand}
      >
        <View style={[styles.logo, { backgroundColor: theme.primary }]}>
          <Ionicons name="calendar-clear" size={18} color={theme.onPrimary} />
        </View>
        <ThemedText type="subtitle">Kairo</ThemedText>
      </Pressable>
      {mode && (
        <>
          <PillButton label="Hoje" onPress={goToday} />
          <IconButton icon="chevron-back" label="Anterior" onPress={() => step(mode, -1)} />
          <IconButton icon="chevron-forward" label="Próximo" onPress={() => step(mode, 1)} />
          <ThemedText type="subtitle" style={styles.title} numberOfLines={1}>
            {periodTitle(mode, selectedDate, theme.settings.week_starts_on)}
          </ThemedText>
        </>
      )}
      <View style={styles.spacer} />
      <View style={[styles.segmented, { borderColor: theme.border }]}>
        {VIEWS.map((view) => {
          const active = view.mode === mode;
          return (
            <Pressable
              key={view.mode}
              accessibilityRole="tab"
              accessibilityLabel={view.label}
              aria-selected={active}
              onPress={() => router.navigate(view.href)}
              style={[styles.segment, active && { backgroundColor: theme.primarySoft }]}
            >
              <ThemedText type={active ? 'smallBold' : 'small'}>{view.label}</ThemedText>
            </Pressable>
          );
        })}
      </View>
      <IconButton
        icon="settings-outline"
        label="Ajustes"
        onPress={() => router.navigate('/settings')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    width: 190,
  },
  logo: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginLeft: Spacing.two,
    flexShrink: 1,
  },
  spacer: {
    flex: 1,
  },
  segmented: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  segment: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});
