import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AppearanceProvider } from '@/features/appearance/AppearanceProvider';
import { SelectedDateProvider } from '@/features/navigation/SelectedDateProvider';
import { RemindersSync } from '@/features/reminders/RemindersSync';
import { WidgetSync } from '@/features/widget/WidgetSync';
import { useIsDesktop } from '@/hooks/use-is-desktop';
import { useTheme } from '@/hooks/use-theme';
import { installWebAlert } from '@/utils/webAlert';

installWebAlert();

function ThemedStack() {
  const theme = useTheme();
  const desktop = useIsDesktop();
  const base = theme.isDark ? DarkTheme : DefaultTheme;
  const modal = desktop
    ? ({ presentation: 'transparentModal', headerShown: false, animation: 'fade' } as const)
    : ({ presentation: 'card', headerShown: true } as const);

  return (
    <ThemeProvider
      value={{
        ...base,
        colors: {
          ...base.colors,
          primary: theme.primary,
          background: theme.background,
          card: theme.background,
          text: theme.text,
          border: theme.border,
        },
      }}
    >
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: true,
          headerStyle: { backgroundColor: theme.background },
          headerShadowVisible: false,
          headerTintColor: theme.text,
          headerTitleStyle: { fontFamily: theme.heading(700), fontSize: 20 * theme.scale },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="event/new" options={{ title: 'Novo compromisso', ...modal }} />
        <Stack.Screen name="event/[id]" options={{ title: 'Compromisso', ...modal }} />
        <Stack.Screen name="calendars/new" options={{ title: 'Nova agenda', ...modal }} />
        <Stack.Screen name="calendars/[id]" options={{ title: 'Agenda', ...modal }} />
        <Stack.Screen name="calendars/index" options={{ title: 'Agendas' }} />
        <Stack.Screen name="appearance" options={{ title: 'Aparência' }} />
        <Stack.Screen name="import" options={{ title: 'Importar do Google' }} />
        <Stack.Screen name="backup" options={{ title: 'Backup' }} />
        <Stack.Screen name="day/[date]" options={{ headerShown: false }} />
      </Stack>
      <RemindersSync />
      <WidgetSync />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AppearanceProvider>
      <SelectedDateProvider>
        <ThemedStack />
      </SelectedDateProvider>
    </AppearanceProvider>
  );
}
