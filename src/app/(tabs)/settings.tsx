import { router } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/card';
import { IconBadge } from '@/components/icon-badge';
import { ListRow } from '@/components/list-row';
import { ChipGroup, OptionPicker } from '@/components/option-picker';
import { Screen } from '@/components/screen';
import { SectionTitle } from '@/components/section-title';
import { SwitchRow } from '@/components/switch-row';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAppearance } from '@/features/appearance/AppearanceProvider';
import { useCalendars } from '@/features/calendars/useCalendars';
import { ALL_DAY_REMINDERS, TIMED_REMINDERS } from '@/features/events/reminderOptions';
import { AddWidgetRow } from '@/features/widget/AddWidgetRow';
import { useIsDesktop } from '@/hooks/use-is-desktop';

function toggle(list: number[], value: number): number[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export default function SettingsScreen() {
  const desktop = useIsDesktop();
  const { settings, update } = useAppearance();
  const { calendars } = useCalendars();
  const visible = calendars.filter((calendar) => calendar.visible).length;

  return (
    <View style={styles.flex}>
      {!desktop && (
        <SafeAreaView edges={['top']}>
          <ThemedText type="display" style={styles.title}>
            Ajustes
          </ThemedText>
        </SafeAreaView>
      )}
      <Screen>
        <SectionTitle>Personalizar</SectionTitle>
        <Card>
          <ListRow
            left={<IconBadge icon="color-palette-outline" />}
            title="Aparência"
            subtitle="Cor de fundo, fontes, números dos dias"
            chevron
            onPress={() => router.push('/appearance')}
          />
          <ListRow
            left={<IconBadge icon="layers-outline" />}
            title="Agendas"
            subtitle={`${calendars.length} agendas, ${visible} visíveis`}
            chevron
            onPress={() => router.push('/calendars')}
          />
          <AddWidgetRow />
        </Card>

        <SectionTitle>Calendário</SectionTitle>
        <Card style={styles.cardBody}>
          <OptionPicker
            label="A semana começa no"
            options={[
              { value: 0, label: 'Domingo' },
              { value: 1, label: 'Segunda' },
            ]}
            value={settings.week_starts_on}
            onChange={(week_starts_on) => update({ week_starts_on })}
          />
          <OptionPicker
            label="Formato da hora"
            options={[
              { value: '24h', label: '19:30' },
              { value: '12h', label: '7:30pm' },
            ]}
            value={settings.time_format}
            onChange={(time_format) => update({ time_format })}
          />
          <SwitchRow
            label="Feriados no Brasil"
            description="Nacionais, calculados no app. A cor fica em Aparência."
            value={settings.show_holidays}
            onChange={(show_holidays) => update({ show_holidays })}
          />
        </Card>

        <SectionTitle>Lembretes padrão</SectionTitle>
        <Card style={styles.cardBody}>
          {Platform.OS !== 'android' && (
            <ThemedText type="caption" themeColor="textSecondary">
              Os lembretes tocam só no app Android. Aqui você escolhe o padrão dos novos
              compromissos.
            </ThemedText>
          )}
          <View style={styles.group}>
            <ThemedText type="smallBold">Com horário</ThemedText>
            <ChipGroup
              options={TIMED_REMINDERS}
              selected={settings.default_reminders}
              onToggle={(value) =>
                update({ default_reminders: toggle(settings.default_reminders, value) })
              }
            />
          </View>
          <View style={styles.group}>
            <ThemedText type="smallBold">Dia inteiro</ThemedText>
            <ChipGroup
              options={ALL_DAY_REMINDERS}
              selected={settings.default_all_day_reminders}
              onToggle={(value) =>
                update({
                  default_all_day_reminders: toggle(settings.default_all_day_reminders, value),
                })
              }
            />
          </View>
        </Card>

        <SectionTitle>Dados</SectionTitle>
        <Card>
          <ListRow
            left={<IconBadge icon="logo-google" />}
            title="Importar do Google Agenda"
            subtitle="Arquivo .ics exportado do Google"
            chevron
            onPress={() => router.push('/import')}
          />
          <ListRow
            left={<IconBadge icon="cloud-download-outline" />}
            title="Backup"
            subtitle="Exportar e restaurar todos os dados"
            chevron
            onPress={() => router.push('/backup')}
          />
        </Card>
        <ThemedText type="caption" themeColor="textMuted" style={styles.footer}>
          Os dados ficam só neste aparelho. Use o backup para levá-los a outro.
        </ThemedText>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  title: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
  },
  cardBody: {
    gap: Spacing.three,
  },
  group: {
    gap: Spacing.two,
  },
  footer: {
    textAlign: 'center',
  },
});
