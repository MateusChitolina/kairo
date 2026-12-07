import { beforeEach, describe, expect, it } from 'vitest';

import { repositories } from '@/data';
import { loadOccurrences } from '@/features/events/occurrences';
import { planImport } from '@/features/import/convert';
import { calendarName, parseIcs, parseLine, parseTime, unfold } from '@/features/import/ics';
import { applyImport, previewImport } from '@/features/import/importService';
import { GOOGLE_ICS } from '@/test/fixtures/google';

const fixture = GOOGLE_ICS;

describe('leitura do .ics', () => {
  it('desdobra linhas e lê parâmetros com aspas', () => {
    expect(unfold('SUMMARY:Lon\r\n ga\r\nX:1')).toEqual(['SUMMARY:Longa', 'X:1']);
    expect(parseLine('DTSTART;TZID="America/Sao_Paulo":20261201T190000')).toEqual({
      name: 'DTSTART',
      params: { TZID: 'America/Sao_Paulo' },
      value: '20261201T190000',
    });
  });

  it('converte datas puras, UTC e fuso', () => {
    expect(parseTime('20261224', { VALUE: 'DATE' })).toEqual({ kind: 'date', date: '2026-12-24' });
    const utc = parseTime('20261210T130000Z', {});
    expect(utc.kind === 'instant' && utc.instant.toISOString()).toBe('2026-12-10T13:00:00.000Z');
    const zoned = parseTime('20261201T190000', { TZID: 'America/Sao_Paulo' });
    expect(zoned.kind === 'instant' && zoned.instant.toISOString()).toBe(
      '2026-12-01T22:00:00.000Z',
    );
  });

  it('lê eventos do Google ignorando alarmes', () => {
    const events = parseIcs(fixture);
    expect(events).toHaveLength(8);
    const pilates = events[0];
    expect(pilates.summary).toBe('Pilates');
    expect(pilates.location).toBe('Studio Centro, sala 2');
    expect(pilates.description).toBe('Levar toalha\nE garrafa');
    expect(pilates.rule?.byDay).toEqual(['TU']);
  });

  it('recusa arquivo que não é calendário', () => {
    expect(() => parseIcs('olá')).toThrow();
  });

  it('planeja: antigos ignorados, semanal dividido, mensal ordinal expandido', () => {
    const plan = planImport(parseIcs(fixture), {
      calendarId: 'c',
      since: '2025-12-06',
      horizon: '2027-12-06',
    });
    expect(plan.ignoredOld).toBe(1);
    expect(plan.recurring).toBe(3);
    expect(plan.expanded).toBe(1);
    expect(calendarName(fixture)).toBe('Mateus');
    const uids = plan.events.map((event) => event.import_uid);
    expect(uids).toContain('corrida@google.com#MO');
    expect(uids).toContain('corrida@google.com#WE');
    expect(
      plan.events.find((event) => event.import_uid === 'corrida@google.com#MO')?.recurrence_until,
    ).toBe('2026-12-16');
    expect(uids.filter((uid) => uid.startsWith('reuniao@'))).toEqual([
      'reuniao@google.com@2026-12-08',
      'reuniao@google.com@2027-01-12',
      'reuniao@google.com@2027-02-09',
    ]);
    const viagem = plan.events.find((event) => event.import_uid === 'viagem@google.com');
    expect([viagem?.start_date, viagem?.end_date]).toEqual(['2026-12-24', '2026-12-26']);
    expect(plan.skips).toEqual(
      expect.arrayContaining([
        { import_uid: 'pilates@google.com', date: '2026-12-15' },
        { import_uid: 'pilates@google.com', date: '2026-12-08' },
      ]),
    );
  });
});

describe('importar para o app', () => {
  let calendarId = '';
  beforeEach(async () => {
    await repositories.backup.replaceAll({
      calendars: [],
      events: [],
      event_exceptions: [],
      event_reminders: [],
      appearance: null,
    });
    calendarId = (await repositories.calendars.create({ nome: 'Google', cor: '#039BE5' })).id;
  });

  it('cria, aplica exceções e não duplica ao importar de novo', async () => {
    const preview = previewImport('google.ics', fixture, '2025-12-06');
    const first = await applyImport(preview.plan, calendarId);
    expect(first.created).toBe(preview.plan.events.length);
    const second = await applyImport(preview.plan, calendarId);
    expect(second).toEqual({ created: 0, updated: 0, unchanged: first.created });

    const changed = previewImport(
      'google.ics',
      fixture.replace('SUMMARY:Dentista', 'SUMMARY:Dentista (retorno)'),
      '2025-12-06',
    );
    const third = await applyImport(changed.plan, calendarId);
    expect(third.updated).toBe(1);

    const december = await loadOccurrences('2026-12-01', '2026-12-31', {
      show_holidays: false,
      holiday_color: '',
    });
    const pilates = december
      .filter((item) => item.title.startsWith('Pilates'))
      .map((item) => `${item.startDate} ${item.title}`)
      .sort();
    expect(pilates).toEqual([
      '2026-12-01 Pilates',
      '2026-12-08 Pilates (mais tarde)',
      '2026-12-22 Pilates',
      '2026-12-29 Pilates',
    ]);
    expect(december.filter((item) => item.title === 'Corrida')).toHaveLength(4);
    expect(december.some((item) => item.title === 'Aniversário da Ana')).toBe(false);
  });
});
