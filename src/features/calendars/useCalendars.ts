import { useEffect, useState } from 'react';

import { repositories } from '@/data';
import { Calendar } from '@/data/types';
import { useDataVersion } from '@/hooks/use-data-version';

export function useCalendars() {
  const version = useDataVersion();
  const [state, setState] = useState<{ version: number; calendars: Calendar[] }>({
    version: -1,
    calendars: [],
  });

  useEffect(() => {
    let active = true;
    repositories.calendars
      .list()
      .then((calendars) => {
        if (active) setState({ version, calendars });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [version]);

  return { calendars: state.calendars, loading: state.version === -1 };
}
