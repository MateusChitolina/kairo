import { expect, Locator, Page } from '@playwright/test';

// A pilha de navegação mantém telas anteriores montadas (ocultas): todo seletor
// considera só o que está visível.
export const text = (page: Page, value: string | RegExp, exact = true) =>
  page.getByText(value, { exact }).filter({ visible: true }).first();

export const field = (page: Page, label: string) =>
  page.getByLabel(label, { exact: true }).filter({ visible: true }).first();

export const button = (page: Page, name: string | RegExp) =>
  page
    .getByRole('button', { name, exact: typeof name === 'string' })
    .filter({ visible: true })
    .first();

export const grid = (page: Page) =>
  page.getByTestId('calendar-grid').filter({ visible: true }).first();

export const chips = (page: Page, title: string) =>
  grid(page).getByRole('button', { name: title, exact: true });

// O Pressable do RN Web descarta o toque em elemento que ainda está se movendo
// (rolagem, animação de tela): só toca quando a posição parar de mudar.
export async function press(page: Page, target: Locator) {
  await target.waitFor();
  await target.scrollIntoViewIfNeeded();
  let last = await target.boundingBox();
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(100);
    const box = await target.boundingBox();
    if (box && last && box.x === last.x && box.y === last.y) break;
    last = box;
  }
  await target.click();
}

export function monthDay(day: number, offsetMonths = 0): string {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + offsetMonths, day);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export async function openApp(page: Page, path = '/') {
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto(path);
  await expect(
    page
      .getByRole('tab', { name: /Ajustes/ })
      .or(text(page, 'Kairo'))
      .or(page.getByRole('heading'))
      .first(),
  ).toBeVisible({ timeout: 60_000 });
}

export async function selectDay(page: Page, day: string) {
  await press(page, grid(page).getByRole('button', { name: `Dia ${day}`, exact: true }));
}

export async function createEvent(
  page: Page,
  options: { title: string; date: string; time?: string; repeat?: string; calendar?: string },
) {
  await press(page, button(page, /^(Novo compromisso|Criar)$/));
  await field(page, 'Título').fill(options.title);
  if (options.calendar) await press(page, button(page, options.calendar));
  await field(page, 'Data de início').fill(options.date);
  if (options.time) await field(page, 'Hora de início').fill(options.time);
  if (options.repeat) await press(page, button(page, options.repeat));
  await press(page, button(page, 'Salvar'));
  await expect(field(page, 'Título')).toBeHidden();
}

// Quantas vezes uma repetição semanal a partir do dia 'day' do mês atual aparece na
// grade de 6 semanas (que inclui começo do mês seguinte), com a semana começando no domingo.
export function weeklyInGrid(day: number): number {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const gridEnd = new Date(first);
  gridEnd.setDate(1 - first.getDay() + 41);
  let count = 0;
  for (
    let date = new Date(now.getFullYear(), now.getMonth(), day);
    date <= gridEnd;
    date.setDate(date.getDate() + 7)
  ) {
    count++;
  }
  return count;
}
