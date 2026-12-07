import { repositories } from '@/data';
import { CalendarEvent, EventPatch } from '@/data/types';
import { ImportedEvent, ImportPlan, planImport } from '@/features/import/convert';
import { calendarName, IcsError, parseIcs } from '@/features/import/ics';
import { addDays, todayKey } from '@/utils/date';

export type ImportPreview = {
  fileName: string;
  calendarName: string;
  plan: ImportPlan;
};

export type ImportSummary = {
  created: number;
  updated: number;
  unchanged: number;
};

// Campos que vêm do .ics. Agenda e cor ficam como o usuário deixou no app.
const SYNCED: (keyof EventPatch)[] = [
  'title',
  'all_day',
  'start_date',
  'end_date',
  'starts_at',
  'ends_at',
  'location',
  'note',
  'recurrence_freq',
  'recurrence_interval',
  'recurrence_until',
];

export function previewImport(fileName: string, text: string, since: string): ImportPreview {
  const parsed = parseIcs(text);
  if (parsed.length === 0) throw new IcsError('Nenhum compromisso encontrado no arquivo.');
  const plan = planImport(parsed, { calendarId: '', since, horizon: addDays(todayKey(), 365) });
  return { fileName, calendarName: calendarName(text), plan };
}

function changes(existing: CalendarEvent, incoming: ImportedEvent): EventPatch {
  const patch: Record<string, unknown> = {};
  for (const key of SYNCED) {
    if (existing[key] !== incoming[key]) patch[key] = incoming[key];
  }
  return patch as EventPatch;
}

// Importar o mesmo arquivo de novo atualiza o que mudou no Google em vez de duplicar:
// cada compromisso guarda o UID do .ics.
export async function applyImport(plan: ImportPlan, calendarId: string): Promise<ImportSummary> {
  const summary: ImportSummary = { created: 0, updated: 0, unchanged: 0 };
  const idByUid = new Map<string, string>();
  const fresh: ImportedEvent[] = [];

  for (const input of plan.events) {
    const existing = await repositories.events.findByImportUid(input.import_uid);
    if (!existing) {
      fresh.push({ ...input, calendar_id: calendarId });
      continue;
    }
    idByUid.set(input.import_uid, existing.id);
    const patch = changes(existing, input);
    if (Object.keys(patch).length === 0) {
      summary.unchanged++;
      continue;
    }
    await repositories.events.update(existing.id, patch);
    summary.updated++;
  }

  const created = await repositories.events.createMany(fresh);
  summary.created = created.length;
  for (const event of created) idByUid.set(event.import_uid!, event.id);

  for (const skip of plan.skips) {
    const eventId = idByUid.get(skip.import_uid);
    if (!eventId) continue;
    await repositories.events.upsertException({
      event_id: eventId,
      occurrence_date: skip.date,
      kind: 'skipped',
      title: null,
      cor: null,
      start_date: null,
      end_date: null,
      starts_at: null,
      ends_at: null,
      location: null,
      note: null,
    });
  }
  return summary;
}
