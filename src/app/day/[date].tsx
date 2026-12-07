import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { useSelectedDate } from '@/features/navigation/SelectedDateProvider';

// Destino de links externos (widget, notificação): kairo://day/AAAA-MM-DD.
export default function DayLink() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { setSelectedDate } = useSelectedDate();
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date ?? '');

  useEffect(() => {
    if (valid) setSelectedDate(date!);
  }, [date, valid, setSelectedDate]);

  return <Redirect href="/" />;
}
