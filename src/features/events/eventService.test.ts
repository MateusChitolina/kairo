import { beforeEach, describe, expect, it } from 'vitest';

import { repositories } from '@/data';
import {
  createEvent,
  deleteEvent,
  EventDraft,
  newDraft,
  updateEvent,
  validateDraft,
} from '@/features/events/eventService';
import { loadOccurrences } from '@/features/events/occurrences';

const settings = { show_holidays: false, holiday_color: '#0B8043' };

async function reset() {
  await repositories.backup.replaceAll({
    calendars: [],
    events: [],
    event_exceptions: [],
    event_reminders: [],
    appearance: null,
  });
  return repositories.calendars.create({ nome: 'Pessoal', cor: '#7986CB' });
}

function weeklyDraft(calendarId: string): EventDraft {
  return {
    ...newDraft('2026-12-01', calendarId, { default_reminders: [30] }),
    title: 'Pilates',
    startTime: '19:00',
    endTime: '20:00',
    recurrence_freq: 'weekly',
  };
}

async function titlesIn(start: string, end: string) {
  const list = await loadOccurrences(start, end, settings);
  return list
    .sort((a, b) => (a.startDate < b.startDate ? -1 : 1))
    .map((item) => `${item.startDate} ${item.title}`);
}

describe('salvar compromissos', () => {
  let calendarId = '';
  beforeEach(async () => {
    calendarId = (await reset()).id;
  });

  it('valida título, fim antes do início e intervalo', () => {
    const draft = newDraft('2026-12-01', calendarId, { default_reminders: [] });
    expect(validateDraft(draft).title).toBeTruthy();
    const errors = validateDraft({
      ...draft,
      title: 'x',
      endDate: '2026-11-30',
      recurrence_freq: 'daily',
      recurrence_interval: 0,
    });
    expect(errors.end).toBeTruthy();
    expect(errors.interval).toBeTruthy();
  });

  it('cria com horário e lembretes', async () => {
    const event = await createEvent(weeklyDraft(calendarId));
    expect(new Date(event.starts_at!).getHours()).toBe(19);
    const reminders = await repositories.reminders.listForEvents([event.id]);
    expect(reminders.map((item) => item.minutes_before)).toEqual([30]);
  });

  it('editar só uma ocorrência não muda as outras', async () => {
    const event = await createEvent(weeklyDraft(calendarId));
    await updateEvent(
      event,
      '2026-12-08',
      {
        ...weeklyDraft(calendarId),
        startDate: '2026-12-09',
        endDate: '2026-12-09',
        title: 'Pilates (troca)',
      },
      'one',
    );
    expect(await titlesIn('2026-12-01', '2026-12-16')).toEqual([
      '2026-12-01 Pilates',
      '2026-12-09 Pilates (troca)',
      '2026-12-15 Pilates',
    ]);
  });

  it('editar "este e os seguintes" divide a série', async () => {
    const event = await createEvent(weeklyDraft(calendarId));
    await updateEvent(
      event,
      '2026-12-15',
      { ...weeklyDraft(calendarId), startDate: '2026-12-15', endDate: '2026-12-15', title: 'Yoga' },
      'following',
    );
    expect(await titlesIn('2026-12-01', '2026-12-29')).toEqual([
      '2026-12-01 Pilates',
      '2026-12-08 Pilates',
      '2026-12-15 Yoga',
      '2026-12-22 Yoga',
      '2026-12-29 Yoga',
    ]);
  });

  it('editar "todos" a partir de uma ocorrência move a série inteira', async () => {
    const event = await createEvent(weeklyDraft(calendarId));
    await updateEvent(
      event,
      '2026-12-15',
      { ...weeklyDraft(calendarId), startDate: '2026-12-16', endDate: '2026-12-16' },
      'all',
    );
    expect(await titlesIn('2026-12-01', '2026-12-16')).toEqual([
      '2026-12-02 Pilates',
      '2026-12-09 Pilates',
      '2026-12-16 Pilates',
    ]);
  });

  it('excluir só uma, as seguintes ou todas', async () => {
    const event = await createEvent(weeklyDraft(calendarId));
    await deleteEvent(event, '2026-12-08', 'one');
    expect(await titlesIn('2026-12-01', '2026-12-15')).toEqual([
      '2026-12-01 Pilates',
      '2026-12-15 Pilates',
    ]);
    await deleteEvent((await repositories.events.get(event.id))!, '2026-12-15', 'following');
    expect(await titlesIn('2026-12-01', '2027-01-31')).toEqual(['2026-12-01 Pilates']);
    await deleteEvent((await repositories.events.get(event.id))!, '2026-12-01', 'all');
    expect(await titlesIn('2026-12-01', '2027-01-31')).toEqual([]);
    expect(await repositories.reminders.listForEvents([event.id])).toEqual([]);
  });

  it('agenda oculta some das ocorrências', async () => {
    await createEvent(weeklyDraft(calendarId));
    await repositories.calendars.update(calendarId, { visible: false });
    expect(await titlesIn('2026-12-01', '2026-12-31')).toEqual([]);
  });
});
