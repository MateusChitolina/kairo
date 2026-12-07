import { defineConfig, devices } from '@playwright/test';

// Roda contra o servidor do Expo já aberto (npx expo start --web). Cada teste começa com o
// armazenamento do navegador vazio, então não depende de dados de execuções anteriores.
export default defineConfig({
  testDir: './e2e',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  workers: 1,
  reporter: 'list',
  use: {
    ...devices['Pixel 7'],
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:8081',
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
