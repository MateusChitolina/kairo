import { useWindowDimensions } from 'react-native';

import { DESKTOP_MIN_WIDTH } from '@/constants/theme';

export function useIsDesktop(): boolean {
  return useWindowDimensions().width >= DESKTOP_MIN_WIDTH;
}
