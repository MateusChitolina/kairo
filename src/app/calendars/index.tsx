import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ListRow } from '@/components/list-row';
import { Screen } from '@/components/screen';
import { ThemedSwitch } from '@/components/themed-switch';
import { ThemedText } from '@/components/themed-text';
import { repositories } from '@/data';
import { useCalendars } from '@/features/calendars/useCalendars';

export default function CalendarsScreen() {
  const { calendars } = useCalendars();

  return (
    <Screen>
      <ThemedText themeColor="textSecondary">
        Toque numa agenda para mudar nome e cor. A chave mostra ou esconde os compromissos dela.
      </ThemedText>
      <Card>
        {calendars.map((calendar) => (
          <ListRow
            key={calendar.id}
            left={<View style={[styles.dot, { backgroundColor: calendar.cor }]} />}
            title={calendar.nome}
            subtitle={calendar.is_default ? 'Agenda padrão' : undefined}
            onPress={() =>
              router.push({ pathname: '/calendars/[id]', params: { id: calendar.id } })
            }
            right={
              <ThemedSwitch
                accessibilityLabel={`Mostrar ${calendar.nome}`}
                value={calendar.visible}
                onValueChange={(visible) => {
                  repositories.calendars.update(calendar.id, { visible }).catch(() => undefined);
                }}
              />
            }
          />
        ))}
      </Card>
      <Button
        title="Nova agenda"
        variant="secondary"
        onPress={() => router.push('/calendars/new')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
});
