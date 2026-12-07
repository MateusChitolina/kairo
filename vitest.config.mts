import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Datas e horários dependem do fuso; os testes fixam o do Brasil para serem reproduzíveis.
process.env.TZ = 'America/Sao_Paulo';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@react-native-async-storage/async-storage': fileURLToPath(
        new URL('./src/test/asyncStorageMock.ts', import.meta.url),
      ),
      'android-widget-internals': fileURLToPath(
        new URL('./node_modules/react-native-android-widget/lib/module', import.meta.url),
      ),
      'react-native-android-widget': fileURLToPath(
        new URL('./src/test/androidWidgetMock.ts', import.meta.url),
      ),
    },
  },
  esbuild: { jsx: 'automatic' },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
