import { useLocalSearchParams } from 'expo-router';

import { FormShell } from '@/components/form-shell';
import { ThemedText } from '@/components/themed-text';
import { useAppearance } from '@/features/appearance/AppearanceProvider';
import { useCalendars } from '@/features/calendars/useCalendars';
import { closeForm } from '@/features/events/closeForm';
import { EventForm } from '@/features/events/EventForm';
import { createEvent, newDraft } from '@/features/events/eventService';
import { todayKey } from '@/utils/date';

export default function NewEventScreen() {
  const { date } = useLocalSearchParams<{ date?: string }>();
  const { settings } = useAppearance();
  const { calendars, loading } = useCalendars();
  const day = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : todayKey();
  const calendar = calendars.find((item) => item.is_default) ?? calendars[0];

  return (
    <FormShell title="Novo compromisso">
      {loading ? null : !calendar ? (
        <ThemedText themeColor="textSecondary">
          Crie uma agenda antes de marcar compromissos.
        </ThemedText>
      ) : (
        <EventForm
          initial={newDraft(day, calendar.id, settings)}
          calendars={calendars}
          submitLabel="Salvar"
          onSubmit={async (draft) => {
            await createEvent(draft);
            closeForm();
          }}
        />
      )}
    </FormShell>
  );
}
