import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';

import { repositories } from '@/data';
import { useAppearance } from '@/features/appearance/AppearanceProvider';
import { loadOccurrences } from '@/features/events/occurrences';
import { planReminders, REMINDER_HORIZON_DAYS } from '@/features/reminders/schedule';
import { useDataVersion } from '@/hooks/use-data-version';
import { addDays, todayKey } from '@/utils/date';

const CHANNEL_ID = 'lembretes';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function reschedule(timeFormat: '24h' | '12h') {
  const permission = await Notifications.getPermissionsAsync();
  const granted = permission.granted || (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Lembretes',
    importance: AndroidImportance.HIGH,
  });

  const start = addDays(todayKey(), -1);
  const end = addDays(todayKey(), REMINDER_HORIZON_DAYS + 8);
  const occurrences = (
    await loadOccurrences(start, end, { show_holidays: false, holiday_color: '' })
  ).filter((item) => !item.isHoliday);
  const reminders = await repositories.reminders.listForEvents([
    ...new Set(occurrences.map((item) => item.event.id)),
  ]);
  const byEvent = new Map<string, number[]>();
  for (const reminder of reminders) {
    byEvent.set(reminder.event_id, [
      ...(byEvent.get(reminder.event_id) ?? []),
      reminder.minutes_before,
    ]);
  }
  const planned = planReminders(occurrences, byEvent, new Date(), timeFormat);

  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const item of planned) {
    await Notifications.scheduleNotificationAsync({
      content: { title: item.title, body: item.body, data: { date: item.date } },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: item.at,
        channelId: CHANNEL_ID,
      },
    });
  }
}

// Reagenda tudo a cada mudança nos dados (cancelar e agendar de novo é simples e
// barato para 30 dias) e abre o dia certo ao tocar na notificação.
export function RemindersSync() {
  const version = useDataVersion();
  const { settings } = useAppearance();
  const timeFormat = settings.time_format;

  useEffect(() => {
    const timer = setTimeout(() => {
      reschedule(timeFormat).catch(() => undefined);
    }, 800);
    return () => clearTimeout(timer);
  }, [version, timeFormat]);

  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const date = response.notification.request.content.data?.date;
      if (typeof date === 'string') router.push({ pathname: '/day/[date]', params: { date } });
    });
    return () => subscription.remove();
  }, []);

  return null;
}
