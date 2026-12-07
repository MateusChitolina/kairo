import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { Button } from '@/components/button';
import { Choice, ChoiceSheet } from '@/components/choice-sheet';
import { FormShell } from '@/components/form-shell';
import { ThemedText } from '@/components/themed-text';
import { repositories } from '@/data';
import { CalendarEvent } from '@/data/types';
import { useCalendars } from '@/features/calendars/useCalendars';
import { closeForm } from '@/features/events/closeForm';
import { EventForm } from '@/features/events/EventForm';
import {
  changesSeries,
  deleteEvent,
  draftFromOccurrence,
  EditScope,
  EventDraft,
  updateEvent,
} from '@/features/events/eventService';
import { expandEvent } from '@/features/events/expand';
import { addDays } from '@/utils/date';

type Loaded = { event: CalendarEvent; occurrenceDate: string; draft: EventDraft };

const ALL_SCOPES: Choice<EditScope>[] = [
  { value: 'one', label: 'Só este' },
  { value: 'following', label: 'Este e os seguintes' },
  { value: 'all', label: 'Todos' },
];

async function load(id: string, on: string | undefined): Promise<Loaded | null> {
  const event = await repositories.events.get(id);
  if (!event) return null;
  const [exceptions, reminders] = await Promise.all([
    repositories.events.listExceptions([id]),
    repositories.reminders.listForEvents([id]),
  ]);
  const minutes = reminders.map((item) => item.minutes_before);
  const seriesStart = event.all_day ? event.start_date! : event.starts_at!.slice(0, 10);
  const day = on ?? seriesStart;
  const occurrence = expandEvent(event, exceptions, addDays(day, -45), addDays(day, 45)).find(
    (item) => item.occurrenceDate === day,
  );
  const base = occurrence ?? expandEvent(event, [], seriesStart, addDays(seriesStart, 1))[0];
  if (!base) return null;
  return {
    event,
    occurrenceDate: base.occurrenceDate,
    draft: draftFromOccurrence(event, base, minutes),
  };
}

export default function EditEventScreen() {
  const { id, on } = useLocalSearchParams<{ id: string; on?: string }>();
  const { calendars } = useCalendars();
  const [state, setState] = useState<{ status: 'loading' | 'missing' | 'ready'; data?: Loaded }>({
    status: 'loading',
  });
  const [pending, setPending] = useState<
    { kind: 'save'; draft: EventDraft; resolve: () => void } | { kind: 'delete' } | null
  >(null);

  useEffect(() => {
    let active = true;
    load(id, on)
      .then((data) => {
        if (active) setState(data ? { status: 'ready', data } : { status: 'missing' });
      })
      .catch(() => {
        if (active) setState({ status: 'missing' });
      });
    return () => {
      active = false;
    };
  }, [id, on]);

  const data = state.data;
  const recurring = !!data?.event.recurrence_freq;

  async function save(draft: EventDraft) {
    if (!data) return;
    if (!recurring) {
      await updateEvent(data.event, data.occurrenceDate, draft, 'all');
      closeForm();
      return;
    }
    await new Promise<void>((resolve) => setPending({ kind: 'save', draft, resolve }));
  }

  async function applyScope(scope: EditScope) {
    const current = pending;
    setPending(null);
    if (!data || !current) return;
    try {
      if (current.kind === 'save') {
        await updateEvent(data.event, data.occurrenceDate, current.draft, scope);
        current.resolve();
      } else {
        await deleteEvent(data.event, data.occurrenceDate, scope);
      }
      closeForm();
    } catch {
      if (current.kind === 'save') current.resolve();
      Alert.alert('Não foi possível salvar', 'Tente de novo.');
    }
  }

  function cancelScope() {
    if (pending?.kind === 'save') pending.resolve();
    setPending(null);
  }

  function askDelete() {
    if (!data) return;
    if (recurring) {
      setPending({ kind: 'delete' });
      return;
    }
    Alert.alert('Excluir compromisso?', `"${data.event.title}" será apagado.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          deleteEvent(data.event, data.occurrenceDate, 'all')
            .then(closeForm)
            .catch(() => Alert.alert('Não foi possível excluir', 'Tente de novo.'));
        },
      },
    ]);
  }

  const scopes =
    pending?.kind === 'save' && data && changesSeries(data.event, pending.draft)
      ? ALL_SCOPES.filter((choice) => choice.value !== 'one')
      : ALL_SCOPES;

  return (
    <FormShell title="Compromisso">
      {state.status === 'missing' && (
        <ThemedText themeColor="textSecondary">Este compromisso não existe mais.</ThemedText>
      )}
      {state.status === 'ready' && data && (
        <EventForm
          initial={data.draft}
          calendars={calendars}
          submitLabel="Salvar"
          onSubmit={save}
          footer={<Button title="Excluir" variant="danger" onPress={askDelete} />}
        />
      )}
      <ChoiceSheet
        visible={pending !== null}
        title={
          pending?.kind === 'delete'
            ? 'Excluir compromisso repetido'
            : 'Salvar compromisso repetido'
        }
        message={
          pending?.kind === 'delete'
            ? 'Quais ocorrências excluir?'
            : 'Aplicar a mudança a quais ocorrências?'
        }
        choices={
          pending?.kind === 'delete'
            ? ALL_SCOPES.map((choice) => ({ ...choice, destructive: true }))
            : scopes
        }
        onChoose={applyScope}
        onCancel={cancelScope}
      />
    </FormShell>
  );
}
