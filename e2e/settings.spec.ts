/// <reference types="node" />
import { expect, test } from '@playwright/test';

import { GOOGLE_ICS } from '../src/test/fixtures/google';
import { button, chips, createEvent, field, monthDay, openApp, press, text } from './helpers';

async function openSettings(page: import('@playwright/test').Page) {
  await press(page, page.getByRole('tab', { name: /Ajustes/ }));
}

test('agenda nova e agenda oculta', async ({ page }) => {
  await openApp(page);
  await openSettings(page);
  await press(page, button(page, 'Agendas'));
  await press(page, button(page, 'Nova agenda'));
  await field(page, 'Nome').fill('Trabalho');
  await press(page, button(page, 'Cor Tangerina'));
  await press(page, button(page, 'Criar agenda'));
  await expect(text(page, 'Trabalho')).toBeVisible();

  await page.goto('/');
  await createEvent(page, {
    title: 'Reunião',
    date: monthDay(14),
    time: '10:00',
    calendar: 'Trabalho',
  });
  await expect(chips(page, 'Reunião')).toHaveCount(1);

  await openSettings(page);
  await press(page, button(page, 'Agendas'));
  await press(
    page,
    page.getByRole('switch', { name: 'Mostrar Trabalho' }).filter({ visible: true }).first(),
  );
  await page.goto('/');
  await expect(chips(page, 'Reunião')).toHaveCount(0);
});

test('excluir agenda movendo os compromissos', async ({ page }) => {
  await openApp(page);
  await createEvent(page, {
    title: 'Treino',
    date: monthDay(15),
    time: '07:00',
    calendar: 'Tarefas',
  });
  await openSettings(page);
  await press(page, button(page, 'Agendas'));
  await press(page, button(page, 'Tarefas'));
  await press(page, button(page, 'Excluir agenda'));
  await press(page, button(page, 'Mover para "Pessoal"'));
  await expect(button(page, 'Tarefas')).toBeHidden();
  await page.goto('/');
  await expect(chips(page, 'Treino')).toHaveCount(1);
});

test('aparência muda e persiste', async ({ page }) => {
  await openApp(page);
  await openSettings(page);
  await press(page, button(page, 'Aparência'));
  await press(page, button(page, 'Cor #F7F3EE'));
  await press(page, page.getByRole('radio', { name: 'Lora' }).first());
  await press(page, button(page, 'Extra'));
  const hasBackground = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('div')].some(
        (div) => getComputedStyle(div).backgroundColor === 'rgb(247, 243, 238)',
      ),
    );
  await expect.poll(hasBackground).toBe(true);

  await page.goto('/');
  await expect(page.getByRole('tab', { name: /Ajustes/ })).toBeVisible();
  await expect.poll(hasBackground).toBe(true);
});

test('2 semanas e Agenda mostram os compromissos', async ({ page }) => {
  await openApp(page);
  const today = new Date();
  const day = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  await createEvent(page, { title: 'Cinema', date: day, time: '21:00' });
  await press(page, page.getByRole('tab', { name: /2 semanas/ }));
  await expect(chips(page, 'Cinema')).toHaveCount(1);
  await press(page, page.getByRole('tab', { name: /Agenda/ }));
  await expect(text(page, 'Hoje')).toBeVisible();
  await expect(text(page, 'Cinema')).toBeVisible();
});

test('importa .ics do Google com prévia, agenda nova e sem duplicar', async ({ page }) => {
  await openApp(page);
  await openSettings(page);
  await press(page, button(page, 'Importar do Google Agenda'));
  await field(page, 'Importar a partir de').fill('2025-12-01');
  for (let round = 0; round < 2; round++) {
    const chooser = page.waitForEvent('filechooser');
    await press(page, button(page, 'Escolher arquivo .ics'));
    await (
      await chooser
    ).setFiles({
      name: 'google.ics',
      mimeType: 'text/calendar',
      buffer: Buffer.from(GOOGLE_ICS),
    });
    await expect(text(page, '1 repetição ajustada', false)).toBeVisible();
    await expect(button(page, round === 0 ? 'Nova agenda "Mateus"' : 'Mateus')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await press(page, button(page, 'Importar'));
    await expect(text(page, 'Importação concluída')).toBeVisible();
  }
  await expect(text(page, '0 compromissos novos.')).toBeVisible();

  await page.goto('/day/2026-12-08');
  await expect(chips(page, 'Pilates (mais tarde)')).toHaveCount(1);
  await expect(chips(page, 'Reunião mensal')).toHaveCount(1);
});

test('feriados ligam e desligam em Ajustes', async ({ page }) => {
  await openApp(page, '/day/2026-12-25');
  await expect(chips(page, 'Natal')).toHaveCount(1);
  await openSettings(page);
  await press(
    page,
    page.getByRole('switch', { name: 'Feriados no Brasil' }).filter({ visible: true }).first(),
  );
  await press(page, page.getByRole('tab', { name: /Mês/ }));
  await expect(chips(page, 'Natal')).toHaveCount(0);
});

test('backup exporta e restaura', async ({ page, browser }) => {
  await openApp(page);
  await createEvent(page, { title: 'Consulta', date: monthDay(9), time: '08:00' });
  await openSettings(page);
  await press(page, button(page, 'Backup'));
  const download = page.waitForEvent('download');
  await press(page, button(page, 'Exportar backup'));
  const file = await (await download).path();
  await expect(text(page, 'Backup gerado com 1 compromissos.')).toBeVisible();

  const fresh = await browser.newPage({ locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });
  await openApp(fresh, '/backup');
  const chooser = fresh.waitForEvent('filechooser');
  await press(fresh, button(fresh, 'Abrir backup'));
  await (await chooser).setFiles(file);
  await press(fresh, button(fresh, 'Substituir tudo'));
  await expect(text(fresh, /Backup restaurado/, false)).toBeVisible();
  await fresh.goto('/');
  await expect(chips(fresh, 'Consulta')).toHaveCount(1);
  await fresh.close();
});
