import { emitChange } from '@/data/changes';
import { mayOccurInRange } from '@/data/eventSpan';
import { LocalDatabase } from '@/data/local/database';
import { Repositories } from '@/data/repositories';
import { CalendarEvent, EventException, EventInput } from '@/data/types';
import { uuidV4 } from '@/utils/uuid';

function now(): string {
  return new Date().toISOString();
}

function buildEvent(input: EventInput, timestamp: string): CalendarEvent {
  const { id, ...rest } = input;
  return { ...rest, id: id ?? uuidV4(), created_at: timestamp, updated_at: timestamp };
}

export function createLocalRepositories(db: LocalDatabase): Repositories {
  return {
    calendars: {
      async list() {
        const data = await db.ready();
        return [...data.calendars].sort((a, b) => a.position - b.position);
      },
      async create(input) {
        const data = await db.ready();
        const timestamp = now();
        const calendar = {
          id: uuidV4(),
          nome: input.nome,
          cor: input.cor,
          visible: input.visible ?? true,
          is_default: data.calendars.length === 0,
          position: data.calendars.reduce((max, item) => Math.max(max, item.position + 1), 0),
          created_at: timestamp,
          updated_at: timestamp,
        };
        await db.write('calendars', [...data.calendars, calendar]);
        emitChange();
        return calendar;
      },
      async update(id, patch) {
        const data = await db.ready();
        const current = data.calendars.find((item) => item.id === id);
        if (!current) throw new Error('Agenda não encontrada.');
        const updated = { ...current, ...patch, updated_at: now() };
        await db.write(
          'calendars',
          data.calendars.map((item) => (item.id === id ? updated : item)),
        );
        emitChange();
        return updated;
      },
      async remove(id) {
        const data = await db.ready();
        const target = data.calendars.find((item) => item.id === id);
        if (target?.is_default) throw new Error('A agenda padrão não pode ser excluída.');
        if (data.events.some((event) => event.calendar_id === id)) {
          throw new Error('A agenda ainda tem compromissos.');
        }
        await db.write(
          'calendars',
          data.calendars.filter((item) => item.id !== id),
        );
        emitChange();
      },
    },

    events: {
      async listInRange(start, end) {
        const data = await db.ready();
        return data.events.filter((event) => mayOccurInRange(event, start, end));
      },
      async get(id) {
        const data = await db.ready();
        return data.events.find((event) => event.id === id) ?? null;
      },
      async findByImportUid(importUid) {
        const data = await db.ready();
        return data.events.find((event) => event.import_uid === importUid) ?? null;
      },
      async listByCalendar(calendarId) {
        const data = await db.ready();
        return data.events.filter((event) => event.calendar_id === calendarId);
      },
      async create(input) {
        const data = await db.ready();
        const event = buildEvent(input, now());
        await db.write('events', [...data.events, event]);
        emitChange();
        return event;
      },
      async createMany(inputs) {
        const data = await db.ready();
        const timestamp = now();
        const created = inputs.map((input) => buildEvent(input, timestamp));
        await db.write('events', [...data.events, ...created]);
        emitChange();
        return created;
      },
      async update(id, patch) {
        const data = await db.ready();
        const current = data.events.find((event) => event.id === id);
        if (!current) throw new Error('Compromisso não encontrado.');
        const updated = { ...current, ...patch, updated_at: now() };
        await db.write(
          'events',
          data.events.map((event) => (event.id === id ? updated : event)),
        );
        emitChange();
        return updated;
      },
      async remove(id) {
        await this.removeMany([id]);
      },
      async removeMany(ids) {
        const data = await db.ready();
        const gone = new Set(ids);
        await db.write(
          'events',
          data.events.filter((event) => !gone.has(event.id)),
        );
        await db.write(
          'event_exceptions',
          data.event_exceptions.filter((item) => !gone.has(item.event_id)),
        );
        await db.write(
          'event_reminders',
          data.event_reminders.filter((item) => !gone.has(item.event_id)),
        );
        emitChange();
      },
      async listExceptions(eventIds) {
        const data = await db.ready();
        const wanted = new Set(eventIds);
        return data.event_exceptions.filter((item) => wanted.has(item.event_id));
      },
      async upsertException(input) {
        const data = await db.ready();
        const timestamp = now();
        const existing = data.event_exceptions.find(
          (item) =>
            item.event_id === input.event_id && item.occurrence_date === input.occurrence_date,
        );
        const exception: EventException = existing
          ? { ...existing, ...input, updated_at: timestamp }
          : { ...input, id: uuidV4(), created_at: timestamp, updated_at: timestamp };
        await db.write('event_exceptions', [
          ...data.event_exceptions.filter((item) => item !== existing),
          exception,
        ]);
        emitChange();
        return exception;
      },
      async removeExceptions(eventId, fromDate) {
        const data = await db.ready();
        await db.write(
          'event_exceptions',
          data.event_exceptions.filter(
            (item) =>
              item.event_id !== eventId ||
              (fromDate !== undefined && item.occurrence_date < fromDate),
          ),
        );
        emitChange();
      },
    },

    reminders: {
      async listForEvents(eventIds) {
        const data = await db.ready();
        const wanted = new Set(eventIds);
        return data.event_reminders.filter((item) => wanted.has(item.event_id));
      },
      async set(eventId, minutesBefore) {
        const data = await db.ready();
        const timestamp = now();
        const unique = [...new Set(minutesBefore)].sort((a, b) => a - b);
        await db.write('event_reminders', [
          ...data.event_reminders.filter((item) => item.event_id !== eventId),
          ...unique.map((minutes) => ({
            event_id: eventId,
            minutes_before: minutes,
            created_at: timestamp,
          })),
        ]);
        emitChange();
      },
    },

    appearance: {
      async get() {
        const data = await db.ready();
        return data.appearance;
      },
      async save(settings) {
        const saved = { ...settings, updated_at: now() };
        await db.write('appearance', saved);
        emitChange();
        return saved;
      },
    },

    backup: {
      async exportAll() {
        const data = await db.ready();
        return {
          calendars: data.calendars,
          events: data.events,
          event_exceptions: data.event_exceptions,
          event_reminders: data.event_reminders,
          appearance: data.appearance,
        };
      },
      async replaceAll(backup) {
        await db.write('calendars', backup.calendars);
        await db.write('events', backup.events);
        await db.write('event_exceptions', backup.event_exceptions);
        await db.write('event_reminders', backup.event_reminders);
        await db.write('appearance', backup.appearance);
        emitChange();
      },
    },
  };
}
