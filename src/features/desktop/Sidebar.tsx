import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { IconButton } from '@/components/icon-button';
import { MiniCalendar } from '@/components/mini-calendar';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { repositories } from '@/data';
import { useAppearance } from '@/features/appearance/AppearanceProvider';
import { useCalendars } from '@/features/calendars/useCalendars';
import { openNewEvent } from '@/features/events/navigation';
import { useSelectedDate } from '@/features/navigation/SelectedDateProvider';
import { useTheme } from '@/hooks/use-theme';

function CheckRow({
  label,
  color,
  checked,
  onToggle,
  onEdit,
}: {
  label: string;
  color: string;
  checked: boolean;
  onToggle: () => void;
  onEdit?: () => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.checkRow}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={label}
        aria-checked={checked}
        onPress={onToggle}
        style={styles.checkPress}
      >
        <View
          style={[
            styles.checkbox,
            { borderColor: color, backgroundColor: checked ? color : 'transparent' },
          ]}
        >
          {checked && <Ionicons name="checkmark" size={14} color={theme.background} />}
        </View>
        <ThemedText type="small" numberOfLines={1} style={styles.flex}>
          {label}
        </ThemedText>
      </Pressable>
      {onEdit && (
        <IconButton
          icon="ellipsis-horizontal"
          size={16}
          label={`Editar ${label}`}
          onPress={onEdit}
        />
      )}
    </View>
  );
}

export function Sidebar() {
  const theme = useTheme();
  const { settings, update } = useAppearance();
  const { selectedDate, setSelectedDate } = useSelectedDate();
  const { calendars } = useCalendars();

  return (
    <ScrollView
      style={[styles.sidebar, { borderColor: theme.border }]}
      contentContainerStyle={styles.content}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Criar"
        onPress={() => openNewEvent(selectedDate)}
        style={({ pressed }) => [
          styles.create,
          { backgroundColor: theme.surfaceMuted },
          pressed && { opacity: 0.8 },
        ]}
      >
        <Ionicons name="add" size={24} color={theme.text} />
        <ThemedText type="bold">Criar</ThemedText>
      </Pressable>

      <MiniCalendar selectedDate={selectedDate} onSelect={setSelectedDate} />

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText type="bold" style={styles.flex}>
            Minhas agendas
          </ThemedText>
          <IconButton
            icon="add"
            size={18}
            label="Nova agenda"
            onPress={() => router.push('/calendars/new')}
          />
        </View>
        {calendars.map((calendar) => (
          <CheckRow
            key={calendar.id}
            label={calendar.nome}
            color={calendar.cor}
            checked={calendar.visible}
            onToggle={() =>
              repositories.calendars.update(calendar.id, { visible: !calendar.visible })
            }
            onEdit={() => router.push({ pathname: '/calendars/[id]', params: { id: calendar.id } })}
          />
        ))}
      </View>

      <View style={styles.section}>
        <ThemedText type="bold">Outras agendas</ThemedText>
        <CheckRow
          label="Feriados no Brasil"
          color={settings.holiday_color}
          checked={settings.show_holidays}
          onToggle={() => update({ show_holidays: !settings.show_holidays })}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 264,
    flexGrow: 0,
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.four,
  },
  create: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.two,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: Radius.lg,
  },
  section: {
    gap: Spacing.one,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkPress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: 6,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
});
