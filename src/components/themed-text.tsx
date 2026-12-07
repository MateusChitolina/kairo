import { Text, TextStyle, type TextProps } from 'react-native';

import { Theme, useTheme } from '@/hooks/use-theme';

type Variant =
  | 'default'
  | 'medium'
  | 'bold'
  | 'small'
  | 'smallBold'
  | 'caption'
  | 'subtitle'
  | 'title'
  | 'display';

type ColorKey = 'text' | 'textSecondary' | 'textMuted' | 'primary' | 'negative' | 'onPrimary';

export type ThemedTextProps = TextProps & {
  type?: Variant;
  themeColor?: ColorKey;
};

const VARIANTS: Record<
  Variant,
  { size: number; line: number; font: 'body' | 'heading'; weight: number }
> = {
  default: { size: 16, line: 22, font: 'body', weight: 400 },
  medium: { size: 16, line: 22, font: 'body', weight: 500 },
  bold: { size: 16, line: 22, font: 'body', weight: 700 },
  small: { size: 14, line: 20, font: 'body', weight: 400 },
  smallBold: { size: 14, line: 20, font: 'body', weight: 700 },
  caption: { size: 12, line: 16, font: 'body', weight: 500 },
  subtitle: { size: 20, line: 26, font: 'heading', weight: 700 },
  title: { size: 28, line: 34, font: 'heading', weight: 700 },
  display: { size: 34, line: 40, font: 'heading', weight: 700 },
};

// Fontes personalizadas não podem receber fontWeight: o peso vem do arquivo de fonte.
export function textStyle(theme: Theme, type: Variant = 'default'): TextStyle {
  const variant = VARIANTS[type];
  return {
    fontFamily:
      variant.font === 'heading' ? theme.heading(variant.weight) : theme.body(variant.weight),
    fontSize: Math.round(variant.size * theme.scale),
    lineHeight: Math.round(variant.line * theme.scale),
  };
}

export function ThemedText({
  style,
  type = 'default',
  themeColor = 'text',
  ...rest
}: ThemedTextProps) {
  const theme = useTheme();
  return <Text style={[textStyle(theme, type), { color: theme[themeColor] }, style]} {...rest} />;
}
