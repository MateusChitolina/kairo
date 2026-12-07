import { Platform, Switch, SwitchProps } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

// No react-native-web a bolinha ligada usa activeThumbColor (fora dos tipos do RN);
// sem ele fica o verde-azulado padrão em vez da cor do tema.
export function ThemedSwitch({ value, ...rest }: SwitchProps) {
  const theme = useTheme();
  const thumb = value ? theme.onPrimary : theme.textMuted;
  const webProps = Platform.OS === 'web' ? ({ activeThumbColor: thumb } as object) : {};
  return (
    <Switch
      value={value}
      trackColor={{ true: theme.primary, false: theme.border }}
      thumbColor={thumb}
      {...webProps}
      {...rest}
    />
  );
}
