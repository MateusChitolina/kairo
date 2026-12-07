import { addDays, makeDateKey, toDateKey } from '@/utils/date';

// Leitor de .ics (RFC 5545) com o que o Google Agenda exporta: VEVENT com DTSTART/DTEND
// (data pura, UTC, TZID ou hora local), RRULE, EXDATE, RECURRENCE-ID e STATUS.

export type IcsProperty = { name: string; params: Record<string, string>; value: string };

export type IcsTime = { kind: 'date'; date: string } | { kind: 'instant'; instant: Date };

export type IcsRule = {
  freq: string;
  interval: number;
  until: IcsTime | null;
  count: number | null;
  byDay: string[];
  // Partes que o app não guarda diretamente (BYMONTHDAY, BYSETPOS...), com valor.
  other: Record<string, string>;
};

export type IcsEvent = {
  uid: string;
  summary: string;
  description: string;
  location: string;
  start: IcsTime;
  end: IcsTime | null;
  durationMinutes: number | null;
  rule: IcsRule | null;
  exdates: IcsTime[];
  recurrenceId: IcsTime | null;
  cancelled: boolean;
};

export class IcsError extends Error {}

export function unfold(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n[ \t]/g, '')
    .split('\n')
    .filter((line) => line.length > 0);
}

// Separa "NOME;P1=a;P2="b:c":valor" respeitando aspas nos parâmetros.
export function parseLine(line: string): IcsProperty | null {
  let inQuotes = false;
  let colon = -1;
  for (let index = 0; index < line.length; index++) {
    const char = line[index];
    if (char === '"') inQuotes = !inQuotes;
    else if (char === ':' && !inQuotes) {
      colon = index;
      break;
    }
  }
  if (colon < 0) return null;
  const head = line.slice(0, colon);
  const value = line.slice(colon + 1);
  const parts = head.match(/(?:[^;"]|"[^"]*")+/g) ?? [];
  const name = (parts[0] ?? '').toUpperCase();
  const params: Record<string, string> = {};
  for (const part of parts.slice(1)) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    params[part.slice(0, eq).toUpperCase()] = part.slice(eq + 1).replace(/^"|"$/g, '');
  }
  return { name, params, value };
}

export function unescapeText(value: string): string {
  return value.replace(/\\([nN,;\\])/g, (_match, char: string) =>
    char === 'n' || char === 'N' ? '\n' : char,
  );
}

function offsetMinutes(utcMillis: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(utcMillis));
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  const asUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour') % 24,
    get('minute'),
    get('second'),
  );
  return (asUtc - utcMillis) / 60000;
}

// Hora "de parede" num fuso IANA para instante. Fuso desconhecido vira hora local.
export function zonedTime(fields: number[], timeZone: string): Date {
  const [year, month, day, hour, minute, second] = fields;
  const wall = Date.UTC(year, month - 1, day, hour, minute, second);
  try {
    let guess = wall - offsetMinutes(wall, timeZone) * 60000;
    guess = wall - offsetMinutes(guess, timeZone) * 60000;
    return new Date(guess);
  } catch {
    return new Date(year, month - 1, day, hour, minute, second);
  }
}

export function parseTime(value: string, params: Record<string, string>): IcsTime {
  const match = value.trim().match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/);
  if (!match) throw new IcsError(`Data inválida: ${value}`);
  const [, y, mo, d, h, mi, s, z] = match;
  if (h === undefined || params.VALUE === 'DATE') {
    return { kind: 'date', date: makeDateKey(Number(y), Number(mo), Number(d)) };
  }
  const fields = [y, mo, d, h, mi, s ?? '0'].map(Number);
  if (z) {
    return {
      kind: 'instant',
      instant: new Date(
        Date.UTC(fields[0], fields[1] - 1, fields[2], fields[3], fields[4], fields[5]),
      ),
    };
  }
  if (params.TZID) return { kind: 'instant', instant: zonedTime(fields, params.TZID) };
  return {
    kind: 'instant',
    instant: new Date(fields[0], fields[1] - 1, fields[2], fields[3], fields[4], fields[5]),
  };
}

export function parseDuration(value: string): number | null {
  const match = value.match(
    /^([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/,
  );
  if (!match) return null;
  const [, sign, w, d, h, m] = match;
  const minutes =
    Number(w ?? 0) * 10080 + Number(d ?? 0) * 1440 + Number(h ?? 0) * 60 + Number(m ?? 0);
  return sign === '-' ? -minutes : minutes;
}

export function parseRule(value: string): IcsRule {
  const parts = Object.fromEntries(
    value.split(';').map((part) => {
      const [key, ...rest] = part.split('=');
      return [key.toUpperCase(), rest.join('=')];
    }),
  );
  const known = new Set(['FREQ', 'INTERVAL', 'UNTIL', 'COUNT', 'BYDAY', 'WKST']);
  return {
    freq: (parts.FREQ ?? '').toUpperCase(),
    interval: Math.max(1, Number(parts.INTERVAL ?? 1) || 1),
    until: parts.UNTIL ? parseTime(parts.UNTIL, {}) : null,
    count: parts.COUNT ? Number(parts.COUNT) : null,
    byDay: parts.BYDAY ? parts.BYDAY.split(',').filter(Boolean) : [],
    other: Object.fromEntries(
      Object.entries(parts).filter(([key]) => !known.has(key) && key !== ''),
    ),
  };
}

export function timeToDateKey(time: IcsTime): string {
  return time.kind === 'date' ? time.date : toDateKey(time.instant);
}

// Nome da agenda no arquivo (o Google exporta X-WR-CALNAME).
export function calendarName(text: string): string {
  const line = unfold(text).find((item) => item.toUpperCase().startsWith('X-WR-CALNAME'));
  return line ? unescapeText(line.slice(line.indexOf(':') + 1)).trim() : '';
}

export function parseIcs(text: string): IcsEvent[] {
  const lines = unfold(text);
  if (!lines.some((line) => line.toUpperCase().startsWith('BEGIN:VCALENDAR'))) {
    throw new IcsError('O arquivo não é um calendário .ics.');
  }
  const events: IcsEvent[] = [];
  let current: IcsProperty[] | null = null;
  let depth = 0;

  for (const line of lines) {
    const upper = line.toUpperCase();
    if (upper === 'BEGIN:VEVENT') {
      current = [];
      depth = 0;
      continue;
    }
    if (!current) continue;
    if (upper.startsWith('BEGIN:')) {
      depth++;
      continue;
    }
    if (upper.startsWith('END:') && upper !== 'END:VEVENT') {
      depth--;
      continue;
    }
    if (upper === 'END:VEVENT') {
      const event = buildEvent(current);
      if (event) events.push(event);
      current = null;
      continue;
    }
    // Propriedades de VALARM e afins não são do evento.
    if (depth > 0) continue;
    const property = parseLine(line);
    if (property) current.push(property);
  }
  return events;
}

function buildEvent(properties: IcsProperty[]): IcsEvent | null {
  const get = (name: string) => properties.find((property) => property.name === name);
  const dtstart = get('DTSTART');
  if (!dtstart) return null;
  try {
    const start = parseTime(dtstart.value, dtstart.params);
    const dtend = get('DTEND');
    const duration = get('DURATION');
    const rrule = get('RRULE');
    const recurrence = get('RECURRENCE-ID');
    return {
      uid: get('UID')?.value.trim() || `${dtstart.value}-${get('SUMMARY')?.value ?? ''}`,
      summary: unescapeText(get('SUMMARY')?.value ?? '').trim(),
      description: unescapeText(get('DESCRIPTION')?.value ?? '').trim(),
      location: unescapeText(get('LOCATION')?.value ?? '').trim(),
      start,
      end: dtend ? parseTime(dtend.value, dtend.params) : null,
      durationMinutes: duration ? parseDuration(duration.value) : null,
      rule: rrule ? parseRule(rrule.value) : null,
      exdates: properties
        .filter((property) => property.name === 'EXDATE')
        .flatMap((property) =>
          property.value.split(',').map((value) => parseTime(value, property.params)),
        ),
      recurrenceId: recurrence ? parseTime(recurrence.value, recurrence.params) : null,
      cancelled: (get('STATUS')?.value ?? '').toUpperCase() === 'CANCELLED',
    };
  } catch {
    return null;
  }
}

// Fim inclusivo de um evento de dia inteiro (DTEND do .ics é exclusivo).
export function allDayEnd(event: IcsEvent): string {
  const start = timeToDateKey(event.start);
  if (event.end?.kind === 'date' && event.end.date > start) return addDays(event.end.date, -1);
  if (event.durationMinutes && event.durationMinutes >= 1440) {
    return addDays(start, Math.ceil(event.durationMinutes / 1440) - 1);
  }
  return start;
}

export function timedEnd(event: IcsEvent, start: Date): Date {
  if (event.end?.kind === 'instant' && event.end.instant >= start) return event.end.instant;
  if (event.durationMinutes !== null && event.durationMinutes >= 0) {
    return new Date(start.getTime() + event.durationMinutes * 60000);
  }
  return start;
}
