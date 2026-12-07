import { beforeEach, describe, expect, it } from 'vitest';

import { repositories } from '@/data';
import { deleteCalendar } from '@/features/calendars/deleteCalendar';
import { createEvent, newDraft } from '@/features/events/eventService';

async function setup() {
  await repositories.backup.replaceAll({
    calendars: [],
    events: [],
    event_exceptions: [],
    event_reminders: [],
    appearance: null,
  });
  const main = await repositories.calendars.create({ nome: 'Pessoal', cor: '#7986CB' });
  const work = await repositories.calendars.create({ nome: 'Trabalho', cor: '#F4511E' });
  await createEvent({
    ...newDraft('2026-12-01', work.id, { default_reminders: [10] }),
    title: 'Reunião',
  });
  return { main, work };
}

describe('excluir agenda', () => {
  let calendars: Awaited<ReturnType<typeof setup>>;
  beforeEach(async () => {
    calendars = await setup();
  });

  it('move os compromissos para outra agenda', async () => {
    await deleteCalendar(calendars.work, calendars.main);
    expect((await repositories.calendars.list()).map((item) => item.nome)).toEqual(['Pessoal']);
    expect(
      (await repositories.events.listByCalendar(calendars.main.id)).map((item) => item.title),
    ).toEqual(['Reunião']);
  });

  it('apaga os compromissos junto', async () => {
    await deleteCalendar(calendars.work, null);
    expect(await repositories.events.listInRange('2026-01-01', '2027-12-31')).toEqual([]);
  });

  it('a agenda padrão não pode ser excluída', async () => {
    await expect(deleteCalendar(calendars.main, null)).rejects.toThrow();
  });
});
