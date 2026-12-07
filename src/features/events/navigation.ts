import { router } from 'expo-router';

import { DisplayOccurrence } from '@/features/events/occurrences';

export function openNewEvent(date: string) {
  router.push({ pathname: '/event/new', params: { date } });
}

export function openOccurrence(occurrence: DisplayOccurrence) {
  if (occurrence.isHoliday) return;
  router.push({
    pathname: '/event/[id]',
    params: { id: occurrence.event.id, on: occurrence.occurrenceDate },
  });
}
