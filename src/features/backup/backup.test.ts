import { describe, expect, it } from 'vitest';

import { BackupData } from '@/data/types';
import { mergeBackups, parseBackup, serializeBackup } from '@/features/backup/backup';
import { makeEvent } from '@/test/factories';

function calendar(id: string, updated_at: string, is_default = false) {
  return {
    id,
    nome: id,
    cor: '#000000',
    visible: true,
    is_default,
    position: 0,
    created_at: '',
    updated_at,
  };
}

const base: BackupData = {
  calendars: [calendar('cal-1', '2026-01-01', true)],
  events: [
    makeEvent({ id: 'e1', calendar_id: 'cal-1', title: 'Antigo', updated_at: '2026-01-01' }),
  ],
  event_exceptions: [],
  event_reminders: [{ event_id: 'e1', minutes_before: 10, created_at: '' }],
  appearance: null,
};

describe('backup', () => {
  it('ida e volta', () => {
    expect(parseBackup(serializeBackup(base))).toEqual(base);
  });

  it('recusa arquivos estranhos ou de versão mais nova', () => {
    expect(() => parseBackup('{}')).toThrow('não é um backup');
    expect(() => parseBackup('nada')).toThrow('não é um backup');
    const newer = JSON.parse(serializeBackup(base));
    newer.schema_version = 999;
    expect(() => parseBackup(JSON.stringify(newer))).toThrow('versão mais nova');
    const broken = JSON.parse(serializeBackup(base));
    broken.data.events[0].calendar_id = 'sumiu';
    expect(() => parseBackup(JSON.stringify(broken))).toThrow('compromissos');
  });

  it('juntar mantém o mais recente e troca os lembretes junto', () => {
    const incoming: BackupData = {
      ...base,
      calendars: [calendar('cal-1', '2026-01-01', true), calendar('cal-2', '2026-02-01', true)],
      events: [
        makeEvent({ id: 'e1', calendar_id: 'cal-1', title: 'Novo', updated_at: '2026-03-01' }),
        makeEvent({ id: 'e2', calendar_id: 'cal-2', title: 'Outro', updated_at: '2026-03-01' }),
      ],
      event_reminders: [{ event_id: 'e1', minutes_before: 60, created_at: '' }],
    };
    const merged = mergeBackups(base, incoming);
    expect(merged.events.map((event) => event.title)).toEqual(['Novo', 'Outro']);
    expect(merged.event_reminders.map((item) => item.minutes_before)).toEqual([60]);
    expect(merged.calendars.filter((item) => item.is_default).map((item) => item.id)).toEqual([
      'cal-1',
    ]);
  });
});
