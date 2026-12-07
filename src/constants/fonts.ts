// Gerado a partir dos pacotes @expo-google-fonts: só os pesos usados pelo app (400, 500,
// 700 e 800, ou o mais próximo que a família tiver). Cada peso é uma família própria no
// React Native, porque fontWeight não escolhe arquivo de fonte personalizada no Android.

export type FontKind = 'serif' | 'sans';

export type FontFamily = {
  id: string;
  label: string;
  kind: FontKind;
  files: Record<number, number>;
};

export const FONT_FAMILIES: FontFamily[] = [
  {
    id: 'playfair-display',
    label: 'Playfair Display',
    kind: 'serif',
    files: {
      400: require('@expo-google-fonts/playfair-display/400Regular/PlayfairDisplay_400Regular.ttf'),
      500: require('@expo-google-fonts/playfair-display/500Medium/PlayfairDisplay_500Medium.ttf'),
      700: require('@expo-google-fonts/playfair-display/700Bold/PlayfairDisplay_700Bold.ttf'),
      800: require('@expo-google-fonts/playfair-display/800ExtraBold/PlayfairDisplay_800ExtraBold.ttf'),
    },
  },
  {
    id: 'cormorant-garamond',
    label: 'Cormorant Garamond',
    kind: 'serif',
    files: {
      400: require('@expo-google-fonts/cormorant-garamond/400Regular/CormorantGaramond_400Regular.ttf'),
      500: require('@expo-google-fonts/cormorant-garamond/500Medium/CormorantGaramond_500Medium.ttf'),
      700: require('@expo-google-fonts/cormorant-garamond/700Bold/CormorantGaramond_700Bold.ttf'),
    },
  },
  {
    id: 'lora',
    label: 'Lora',
    kind: 'serif',
    files: {
      400: require('@expo-google-fonts/lora/400Regular/Lora_400Regular.ttf'),
      500: require('@expo-google-fonts/lora/500Medium/Lora_500Medium.ttf'),
      700: require('@expo-google-fonts/lora/700Bold/Lora_700Bold.ttf'),
    },
  },
  {
    id: 'dm-serif-display',
    label: 'DM Serif Display',
    kind: 'serif',
    files: {
      400: require('@expo-google-fonts/dm-serif-display/400Regular/DMSerifDisplay_400Regular.ttf'),
    },
  },
  {
    id: 'inter',
    label: 'Inter',
    kind: 'sans',
    files: {
      400: require('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf'),
      500: require('@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf'),
      700: require('@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf'),
      800: require('@expo-google-fonts/inter/800ExtraBold/Inter_800ExtraBold.ttf'),
    },
  },
  {
    id: 'dm-sans',
    label: 'DM Sans',
    kind: 'sans',
    files: {
      400: require('@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf'),
      500: require('@expo-google-fonts/dm-sans/500Medium/DMSans_500Medium.ttf'),
      700: require('@expo-google-fonts/dm-sans/700Bold/DMSans_700Bold.ttf'),
      800: require('@expo-google-fonts/dm-sans/800ExtraBold/DMSans_800ExtraBold.ttf'),
    },
  },
  {
    id: 'montserrat',
    label: 'Montserrat',
    kind: 'sans',
    files: {
      400: require('@expo-google-fonts/montserrat/400Regular/Montserrat_400Regular.ttf'),
      500: require('@expo-google-fonts/montserrat/500Medium/Montserrat_500Medium.ttf'),
      700: require('@expo-google-fonts/montserrat/700Bold/Montserrat_700Bold.ttf'),
      800: require('@expo-google-fonts/montserrat/800ExtraBold/Montserrat_800ExtraBold.ttf'),
    },
  },
  {
    id: 'poppins',
    label: 'Poppins',
    kind: 'sans',
    files: {
      400: require('@expo-google-fonts/poppins/400Regular/Poppins_400Regular.ttf'),
      500: require('@expo-google-fonts/poppins/500Medium/Poppins_500Medium.ttf'),
      700: require('@expo-google-fonts/poppins/700Bold/Poppins_700Bold.ttf'),
      800: require('@expo-google-fonts/poppins/800ExtraBold/Poppins_800ExtraBold.ttf'),
    },
  },
  {
    id: 'nunito',
    label: 'Nunito',
    kind: 'sans',
    files: {
      400: require('@expo-google-fonts/nunito/400Regular/Nunito_400Regular.ttf'),
      500: require('@expo-google-fonts/nunito/500Medium/Nunito_500Medium.ttf'),
      700: require('@expo-google-fonts/nunito/700Bold/Nunito_700Bold.ttf'),
      800: require('@expo-google-fonts/nunito/800ExtraBold/Nunito_800ExtraBold.ttf'),
    },
  },
  {
    id: 'quicksand',
    label: 'Quicksand',
    kind: 'sans',
    files: {
      400: require('@expo-google-fonts/quicksand/400Regular/Quicksand_400Regular.ttf'),
      500: require('@expo-google-fonts/quicksand/500Medium/Quicksand_500Medium.ttf'),
      700: require('@expo-google-fonts/quicksand/700Bold/Quicksand_700Bold.ttf'),
    },
  },
];
