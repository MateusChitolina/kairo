import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { Button } from '@/components/button';
import { Choice, ChoiceSheet } from '@/components/choice-sheet';
import { FormShell } from '@/components/form-shell';
import { ThemedText } from '@/components/themed-text';
import { repositories } from '@/data';
import { CalendarForm } from '@/features/calendars/CalendarForm';
import { deleteCalendar } from '@/features/calendars/deleteCalendar';
import { useCalendars } from '@/features/calendars/useCalendars';
import { closeForm } from '@/features/events/closeForm';

export default function EditCalendarScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { calendars, loading } = useCalendars();
  const [choosing, setChoosing] = useState(false);
  const calendar = calendars.find((item) => item.id === id);
  const fallback = calendars.find((item) => item.is_default && item.id !== id);

  async function remove(moveTo: boolean) {
    setChoosing(false);
    if (!calendar) return;
    try {
      await deleteCalendar(calendar, moveTo ? (fallback ?? null) : null);
      closeForm();
    } catch (error) {
      Alert.alert(
        'Não foi possível excluir',
        error instanceof Error ? error.message : 'Tente de novo.',
      );
    }
  }

  async function askDelete() {
    if (!calendar) return;
    const events = await repositories.events.listByCalendar(calendar.id);
    if (events.length === 0) {
      Alert.alert('Excluir agenda?', `"${calendar.nome}" será apagada.`, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => remove(false) },
      ]);
      return;
    }
    setChoosing(true);
  }

  const choices: Choice<'move' | 'delete'>[] = [
    ...(fallback ? [{ value: 'move' as const, label: `Mover para "${fallback.nome}"` }] : []),
    { value: 'delete', label: 'Apagar os compromissos', destructive: true },
  ];

  return (
    <FormShell title="Agenda">
      {!loading && !calendar && (
        <ThemedText themeColor="textSecondary">Esta agenda não existe mais.</ThemedText>
      )}
      {calendar && (
        <CalendarForm
          key={calendar.id}
          initial={{ nome: calendar.nome, cor: calendar.cor }}
          submitLabel="Salvar"
          onSubmit={async (values) => {
            await repositories.calendars.update(calendar.id, values);
            closeForm();
          }}
          footer={
            calendar.is_default ? (
              <ThemedText type="caption" themeColor="textMuted">
                Esta é a agenda padrão e não pode ser excluída.
              </ThemedText>
            ) : (
              <Button title="Excluir agenda" variant="danger" onPress={askDelete} />
            )
          }
        />
      )}
      <ChoiceSheet
        visible={choosing}
        title="Excluir agenda"
        message="Esta agenda tem compromissos. O que fazer com eles?"
        choices={choices}
        onChoose={(value) => remove(value === 'move')}
        onCancel={() => setChoosing(false)}
      />
    </FormShell>
  );
}
