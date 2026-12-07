import { repositories } from '@/data';
import { Calendar } from '@/data/types';

// Antes de excluir a agenda, os compromissos dela vão para outra agenda ou são
// apagados junto, conforme a escolha do usuário.
export async function deleteCalendar(calendar: Calendar, moveTo: Calendar | null): Promise<void> {
  const events = await repositories.events.listByCalendar(calendar.id);
  if (moveTo) {
    for (const event of events) {
      await repositories.events.update(event.id, { calendar_id: moveTo.id });
    }
  } else {
    await repositories.events.removeMany(events.map((event) => event.id));
  }
  await repositories.calendars.remove(calendar.id);
}
