import { useEffect } from 'react';

import { useAppearance } from '@/features/appearance/AppearanceProvider';
import { widgetApi } from '@/features/widget/widgetApi';
import { useDataVersion } from '@/hooks/use-data-version';

// Qualquer mudança em compromisso, agenda ou aparência regrava o snapshot e pede
// para todos os widgets se redesenharem.
export function WidgetSync() {
  const version = useDataVersion();
  const { settings } = useAppearance();

  useEffect(() => {
    const api = widgetApi();
    if (!api) return;
    const timer = setTimeout(() => {
      api.updateWidgets().catch(() => undefined);
    }, 600);
    return () => clearTimeout(timer);
  }, [version, settings]);

  return null;
}
