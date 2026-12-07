export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  xs: 4,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

// Abaixo disso a tela é tratada como celular; acima, como computador (barra lateral).
export const DESKTOP_MIN_WIDTH = 1024;
