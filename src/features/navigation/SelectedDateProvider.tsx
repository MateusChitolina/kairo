import { createContext, ReactNode, useContext, useState } from 'react';

import { addDays, addMonthsClamped, todayKey } from '@/utils/date';

export type ViewMode = 'month' | 'fortnight' | 'agenda';

type SelectedDateValue = {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  goToday: () => void;
  step: (mode: ViewMode, direction: 1 | -1) => void;
};

const SelectedDateContext = createContext<SelectedDateValue | null>(null);

// Dia selecionado compartilhado entre Mês, 2 semanas, Agenda e a barra lateral.
export function SelectedDateProvider({ children }: { children: ReactNode }) {
  const [selectedDate, setSelectedDate] = useState(todayKey);

  const value: SelectedDateValue = {
    selectedDate,
    setSelectedDate,
    goToday: () => setSelectedDate(todayKey()),
    step: (mode, direction) =>
      setSelectedDate((current) => {
        if (mode === 'month') {
          const first = addMonthsClamped(current.slice(0, 7) + '-01', direction);
          const today = todayKey();
          return today.slice(0, 7) === first.slice(0, 7) ? today : first;
        }
        if (mode === 'fortnight') return addDays(current, 14 * direction);
        return addDays(current, 7 * direction);
      }),
  };

  return <SelectedDateContext.Provider value={value}>{children}</SelectedDateContext.Provider>;
}

export function useSelectedDate(): SelectedDateValue {
  const context = useContext(SelectedDateContext);
  if (!context) throw new Error('useSelectedDate fora do SelectedDateProvider');
  return context;
}
