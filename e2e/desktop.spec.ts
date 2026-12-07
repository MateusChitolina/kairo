import { expect, test } from '@playwright/test';

import { button, chips, createEvent, monthDay, openApp, press, text } from './helpers';

test.use({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false });

test('layout de computador: criar, abrir o dia e esconder feriados', async ({ page }) => {
  await openApp(page);
  await expect(button(page, 'Criar')).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Feriados no Brasil' })).toBeVisible();

  await createEvent(page, { title: 'Almoço', date: monthDay(18), time: '12:30' });
  await expect(chips(page, 'Almoço')).toHaveCount(1);
  await expect(text(page, /12:30 Almoço/, false)).toBeVisible();

  await press(page, page.getByRole('button', { name: `Dia ${monthDay(18)}`, exact: true }));
  await expect(button(page, 'Criar compromisso neste dia')).toBeVisible();
  await press(page, button(page, 'Fechar'));

  await page.goto('/day/2026-12-25');
  await expect(chips(page, 'Natal')).toHaveCount(1);
  await press(page, page.getByRole('checkbox', { name: 'Feriados no Brasil' }));
  await expect(chips(page, 'Natal')).toHaveCount(0);

  await press(page, page.getByRole('checkbox', { name: 'Pessoal' }));
  await press(page, page.getByRole('tab', { name: '2 semanas' }));
  await expect(text(page, /de dez\. de 2026/, false)).toBeVisible();
});

test('muitos compromissos num dia mostram "Mais N"', async ({ page }) => {
  await openApp(page);
  for (let index = 1; index <= 6; index++) {
    await createEvent(page, { title: `Tarefa ${index}`, date: monthDay(20), time: `0${index}:00` });
  }
  const more = page.getByRole('button', { name: new RegExp(`^Mais \\d+ em ${monthDay(20)}$`) });
  await expect(more).toBeVisible();
  await press(page, more);
  await expect(text(page, 'Tarefa 6')).toBeVisible();
});
