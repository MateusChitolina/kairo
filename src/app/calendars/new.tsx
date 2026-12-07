import { CalendarForm } from '@/features/calendars/CalendarForm';
import { FormShell } from '@/components/form-shell';
import { repositories } from '@/data';
import { closeForm } from '@/features/events/closeForm';
import { EVENT_COLORS } from '@/constants/palette';

export default function NewCalendarScreen() {
  return (
    <FormShell title="Nova agenda">
      <CalendarForm
        initial={{ nome: '', cor: EVENT_COLORS[0].value }}
        submitLabel="Criar agenda"
        onSubmit={async (values) => {
          await repositories.calendars.create(values);
          closeForm();
        }}
      />
    </FormShell>
  );
}
