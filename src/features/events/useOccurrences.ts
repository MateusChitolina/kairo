import { useEffect, useState } from 'react';

import { useAppearance } from '@/features/appearance/AppearanceProvider';
import { DisplayOccurrence, loadOccurrences } from '@/features/events/occurrences';
import { useDataVersion } from '@/hooks/use-data-version';

export function useOccurrences(start: string, end: string) {
  const { settings } = useAppearance();
  const version = useDataVersion();
  const [state, setState] = useState<{
    key: string;
    occurrences: DisplayOccurrence[];
    error: string;
  }>({ key: '', occurrences: [], error: '' });
  const key = `${start}|${end}|${version}|${settings.show_holidays}|${settings.holiday_color}`;

  useEffect(() => {
    let active = true;
    loadOccurrences(start, end, settings)
      .then((occurrences) => {
        if (active) setState({ key, occurrences, error: '' });
      })
      .catch(() => {
        if (active)
          setState({ key, occurrences: [], error: 'Não foi possível carregar os compromissos.' });
      });
    return () => {
      active = false;
    };
    // A chave já resume tudo que muda o resultado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return {
    occurrences: state.occurrences,
    error: state.error,
    loading: state.key !== key,
  };
}
