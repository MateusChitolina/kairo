import { CalendarEvent, EventInput, RecurrenceFreq } from '@/data/types';
import { nthOccurrenceStart } from '@/features/events/expand';
import { allDayEnd, IcsEvent, IcsRule, timedEnd, timeToDateKey } from '@/features/import/ics';
import {
  addDays,
  addMonthsClamped,
  combineDateAndTime,
  dateKeyParts,
  daysBetween,
  lastDayOfMonth,
  makeDateKey,
  timeOfDay,
  weekday,
} from '@/utils/date';

export type ImportedEvent = EventInput & { import_uid: string };
export type ImportPlan = {
  events: ImportedEvent[];
  // Ocorrências a pular (EXDATE, ou substituídas por um RECURRENCE-ID).
  skips: { import_uid: string; date: string }[];
  ignoredOld: number;
  // Séries mantidas como repetição e séries que viraram compromissos avulsos.
  recurring: number;
  expanded: number;
};

const FREQS: Record<string, RecurrenceFreq> = {
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
};
const WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
// Repetições que o app não representa viram compromissos avulsos até o horizonte
// (1 ano à frente), com este teto por série.
const EXPAND_MAX = 300;
const EXPAND_STEPS = 5000;

function baseInput(event: IcsEvent, calendarId: string, uid: string, start: string): ImportedEvent {
  const allDay = event.start.kind === 'date';
  const originalStart = timeToDateKey(event.start);
  const shift = daysBetween(originalStart, start);
  let times: Pick<CalendarEvent, 'start_date' | 'end_date' | 'starts_at' | 'ends_at'>;
  if (allDay) {
    times = {
      start_date: start,
      end_date: addDays(allDayEnd(event), shift),
      starts_at: null,
      ends_at: null,
    };
  } else {
    const instant = event.start.kind === 'instant' ? event.start.instant : new Date();
    const end = timedEnd(event, instant);
    const startAt = combineDateAndTime(start, timeOfDay(instant));
    times = {
      start_date: null,
      end_date: null,
      starts_at: startAt.toISOString(),
      ends_at: new Date(startAt.getTime() + (end.getTime() - instant.getTime())).toISOString(),
    };
  }
  return {
    calendar_id: calendarId,
    title: event.summary || '(Sem título)',
    cor: null,
    all_day: allDay,
    ...times,
    location: event.location || null,
    note: event.description || null,
    recurrence_freq: null,
    recurrence_interval: 1,
    recurrence_until: null,
    import_uid: uid,
  };
}

function endDateOf(input: ImportedEvent): string {
  return input.all_day
    ? input.end_date!
    : timeToDateKey({ kind: 'instant', instant: new Date(input.ends_at!) });
}

function plainWeekdays(rule: IcsRule): number[] | null {
  const days = rule.byDay.map((code) => WEEKDAYS.indexOf(code.toUpperCase()));
  return days.every((day) => day >= 0) ? days : null;
}

// Dias de uma regra mensal com BYDAY ordinal ("2TU", "-1FR") ou BYMONTHDAY.
function monthlyDays(rule: IcsRule, year: number, month: number): string[] {
  const raw = rule.other;
  const last = lastDayOfMonth(year, month);
  const days: number[] = [];
  if (raw.BYMONTHDAY) {
    for (const part of raw.BYMONTHDAY.split(',')) {
      const value = Number(part);
      const day = value < 0 ? last + value + 1 : value;
      if (day >= 1 && day <= last) days.push(day);
    }
  }
  for (const code of rule.byDay) {
    const match = code.toUpperCase().match(/^([+-]?\d+)?(SU|MO|TU|WE|TH|FR|SA)$/);
    if (!match) continue;
    const target = WEEKDAYS.indexOf(match[2]);
    const matching: number[] = [];
    for (let day = 1; day <= last; day++) {
      if (weekday(makeDateKey(year, month, day)) === target) matching.push(day);
    }
    if (!match[1]) days.push(...matching);
    else {
      const ordinal = Number(match[1]);
      const day = ordinal > 0 ? matching[ordinal - 1] : matching[matching.length + ordinal];
      if (day) days.push(day);
    }
  }
  return [...new Set(days)].sort((a, b) => a - b).map((day) => makeDateKey(year, month, day));
}

function untilKey(rule: IcsRule): string | null {
  return rule.until ? timeToDateKey(rule.until) : null;
}

// BYMONTHDAY/BYMONTH iguais ao próprio início não mudam nada (o Google às vezes inclui).
function meaningfulParts(rule: IcsRule, start: string): string[] {
  const { day, month } = dateKeyParts(start);
  return Object.entries(rule.other)
    .filter(
      ([key, value]) =>
        !(key === 'BYMONTHDAY' && Number(value) === day) &&
        !(key === 'BYMONTH' && Number(value) === month),
    )
    .map(([key]) => key);
}

export function planImport(
  events: IcsEvent[],
  options: { calendarId: string; since: string; horizon: string },
): ImportPlan {
  const plan: ImportPlan = { events: [], skips: [], ignoredOld: 0, recurring: 0, expanded: 0 };
  const masters = new Map<string, string[]>();

  function push(input: ImportedEvent) {
    const lastDay = input.recurrence_freq
      ? (input.recurrence_until ?? '9999-12-31')
      : endDateOf(input);
    if (lastDay < options.since) {
      plan.ignoredOld++;
      return false;
    }
    plan.events.push(input);
    return true;
  }

  for (const event of events) {
    if (event.recurrenceId) continue;
    const start = timeToDateKey(event.start);
    const freq = event.rule ? FREQS[event.rule.freq] : undefined;
    const rule = event.rule;

    if (!rule || !freq) {
      if (!event.cancelled) push(baseInput(event, options.calendarId, event.uid, start));
      continue;
    }

    const weekdays = plainWeekdays(rule);
    const extra = meaningfulParts(rule, start);
    const simpleBy = extra.length === 0;
    const exdates = new Set(event.exdates.map(timeToDateKey));

    if (freq === 'weekly' && simpleBy && weekdays && weekdays.length > 1) {
      // Uma série semanal por dia da semana, todas com o mesmo fim.
      const weekStart = addDays(start, -((weekday(start) - 1 + 7) % 7));
      const starts = weekdays.map((day) => {
        const candidate = addDays(weekStart, (day - 1 + 7) % 7);
        return candidate < start ? addDays(candidate, 7 * rule.interval) : candidate;
      });
      let until = untilKey(rule);
      if (rule.count) {
        const dates: string[] = [];
        for (let week = 0; dates.length < rule.count && week < 5000; week++) {
          for (const first of [...starts].sort()) {
            const date = addDays(first, week * 7 * rule.interval);
            if (dates.length < rule.count) dates.push(date);
          }
        }
        until = dates.sort().at(-1) ?? until;
      }
      const uids: string[] = [];
      starts.forEach((first, index) => {
        const uid = `${event.uid}#${WEEKDAYS[weekdays[index]]}`;
        const added = push({
          ...baseInput(event, options.calendarId, uid, first),
          recurrence_freq: 'weekly',
          recurrence_interval: rule.interval,
          recurrence_until: until,
        });
        if (added) uids.push(uid);
      });
      masters.set(event.uid, uids);
      if (uids.length > 0) plan.recurring++;
      for (const date of exdates) {
        const uid = `${event.uid}#${WEEKDAYS[weekday(date)]}`;
        if (uids.includes(uid)) plan.skips.push({ import_uid: uid, date });
      }
      continue;
    }

    const plainMonthly =
      freq === 'monthly' &&
      extra.every((key) => key === 'BYMONTHDAY') &&
      (rule.byDay.length > 0 || 'BYMONTHDAY' in rule.other);
    const isSimple =
      simpleBy &&
      (rule.byDay.length === 0 || (weekdays?.length === 1 && weekdays[0] === weekday(start)));

    if (isSimple) {
      const draftEvent = baseInput(event, options.calendarId, event.uid, start);
      let until = untilKey(rule);
      if (rule.count) {
        const asEvent = {
          ...draftEvent,
          recurrence_freq: freq,
          recurrence_interval: rule.interval,
        } as CalendarEvent;
        until = nthOccurrenceStart(asEvent, start, Math.max(0, rule.count - 1));
      }
      const added = push({
        ...draftEvent,
        recurrence_freq: freq,
        recurrence_interval: rule.interval,
        recurrence_until: until,
      });
      if (added) {
        plan.recurring++;
        masters.set(event.uid, [event.uid]);
        for (const date of exdates) plan.skips.push({ import_uid: event.uid, date });
      }
      continue;
    }

    // Regras que o app não guarda (ex.: "segunda terça do mês"): vira compromissos avulsos.
    const limit = [untilKey(rule), options.horizon]
      .filter((value): value is string => !!value)
      .sort()[0];
    const dates: string[] = [];
    if (plainMonthly) {
      let { year, month } = dateKeyParts(start);
      for (let step = 0; step < EXPAND_STEPS; step++) {
        const monthDates = monthlyDays(rule, year, month).filter((date) => date >= start);
        for (const date of monthDates) {
          if (rule.count && dates.length >= rule.count) break;
          dates.push(date);
        }
        if ((rule.count && dates.length >= rule.count) || makeDateKey(year, month, 1) > limit)
          break;
        const next = addMonthsClamped(makeDateKey(year, month, 1), rule.interval);
        ({ year, month } = dateKeyParts(next));
      }
    } else {
      const asEvent = {
        recurrence_freq: freq,
        recurrence_interval: rule.interval,
      } as CalendarEvent;
      for (let n = 0; n < EXPAND_STEPS; n++) {
        if (rule.count && n >= rule.count) break;
        const date = nthOccurrenceStart(asEvent, start, n);
        if (date > limit) break;
        dates.push(date);
      }
    }
    // As anteriores a "importar a partir de" ficam de fora sem contar como antigas.
    const kept = dates
      .filter((date) => date >= options.since && date <= limit && !exdates.has(date))
      .slice(0, EXPAND_MAX);
    if (kept.length > 0) plan.expanded++;
    for (const date of kept) {
      push(baseInput(event, options.calendarId, `${event.uid}@${date}`, date));
    }
  }

  // Ocorrências alteradas no Google: avulsas, e a original some da série.
  for (const event of events) {
    if (!event.recurrenceId) continue;
    const date = timeToDateKey(event.recurrenceId);
    const uids = masters.get(event.uid) ?? [];
    const target = uids.length > 1 ? `${event.uid}#${WEEKDAYS[weekday(date)]}` : uids[0];
    if (target) plan.skips.push({ import_uid: target, date });
    if (!event.cancelled) {
      push(
        baseInput(event, options.calendarId, `${event.uid}#${date}`, timeToDateKey(event.start)),
      );
    }
  }

  return plan;
}
