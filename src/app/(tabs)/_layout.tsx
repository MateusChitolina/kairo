import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { ComponentProps, useState } from 'react';
import { ColorValue, StyleSheet, View } from 'react-native';

import { Sidebar } from '@/features/desktop/Sidebar';
import { TopBar } from '@/features/desktop/TopBar';
import { useIsDesktop } from '@/hooks/use-is-desktop';
import { useTheme } from '@/hooks/use-theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

function tabIcon(name: IconName, focusedName: IconName) {
  function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <Ionicons name={focused ? focusedName : name} size={23} color={color as string} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  const theme = useTheme();
  const desktop = useIsDesktop();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const tabs = (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarLabelStyle: { fontFamily: theme.body(500), fontSize: 11 },
        tabBarStyle: desktop
          ? { display: 'none' }
          : { backgroundColor: theme.background, borderTopColor: theme.border },
        sceneStyle: { backgroundColor: theme.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Mês', tabBarIcon: tabIcon('calendar-outline', 'calendar') }}
      />
      <Tabs.Screen
        name="fortnight"
        options={{ title: '2 semanas', tabBarIcon: tabIcon('albums-outline', 'albums') }}
      />
      <Tabs.Screen
        name="agenda"
        options={{ title: 'Agenda', tabBarIcon: tabIcon('list-outline', 'list') }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Ajustes', tabBarIcon: tabIcon('settings-outline', 'settings') }}
      />
    </Tabs>
  );

  if (!desktop) return tabs;

  return (
    <View style={[styles.flex, { backgroundColor: theme.background }]}>
      <TopBar onToggleSidebar={() => setSidebarOpen((open) => !open)} />
      <View style={[styles.flex, styles.row]}>
        {sidebarOpen && <Sidebar />}
        <View style={styles.flex}>{tabs}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
  },
});
