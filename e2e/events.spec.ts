import { expect, test } from '@playwright/test';

import {
  button,
  chips,
  createEvent,
  field,
  monthDay,
  openApp,
  press,
  selectDay,
  text,
  weeklyInGrid,
} from './helpers';

test('cria, edita e exclui um compromisso com horário', async ({ page }) => {
  await openApp(page);
  const day = monthDay(10);
  await createEvent(page, { title: 'Dentista', date: day, time: '15:00' });

  await expect(chips(page, 'Dentista')).toHaveCount(1);
  await selectDay(page, day);
  await expect(text(page, '15:00 – 16:00')).toBeVisible();

  await press(
    page,
    page.getByRole('button', { name: 'Dentista' }).filter({ visible: true }).last(),
  );
  await field(page, 'Título').fill('Dentista (retorno)');
  await press(page, button(page, 'Salvar'));
  await expect(chips(page, 'Dentista (retorno)')).toHaveCount(1);

  await press(
    page,
    page.getByRole('button', { name: 'Dentista (retorno)' }).filter({ visible: true }).last(),
  );
  await press(page, button(page, 'Excluir'));
  await expect(chips(page, 'Dentista (retorno)')).toHaveCount(0);
  await expect(text(page, 'Nada marcado para este dia.')).toBeVisible();
});

test('valida o formulário', async ({ page }) => {
  await openApp(page);
  await press(page, button(page, 'Novo compromisso'));
  await press(page, button(page, 'Salvar'));
  await expect(text(page, 'Dê um título ao compromisso.')).toBeVisible();
  await field(page, 'Título').fill('X');
  await field(page, 'Data de fim').fill(monthDay(1));
  await field(page, 'Data de início').fill(monthDay(5));
  await field(page, 'Data de fim').fill(monthDay(2));
  await press(page, button(page, 'Salvar'));
  await expect(text(page, 'O fim não pode ser antes do início.')).toBeVisible();
});

test('repetição: editar só um e excluir os seguintes', async ({ page }) => {
  await openApp(page);
  await createEvent(page, {
    title: 'Pilates',
    date: monthDay(2),
    time: '19:00',
    repeat: 'Toda semana',
  });
  const total = weeklyInGrid(2);
  await expect(chips(page, 'Pilates')).toHaveCount(total);

  await selectDay(page, monthDay(16));
  await press(page, page.getByRole('button', { name: 'Pilates' }).filter({ visible: true }).last());
  await field(page, 'Título').fill('Pilates especial');
  await press(page, button(page, 'Salvar'));
  await expect(button(page, 'Só este')).toBeVisible();
  await press(page, button(page, 'Só este'));
  await expect(chips(page, 'Pilates')).toHaveCount(total - 1);
  await expect(chips(page, 'Pilates especial')).toHaveCount(1);

  await selectDay(page, monthDay(23));
  await press(page, page.getByRole('button', { name: 'Pilates' }).filter({ visible: true }).last());
  await press(page, button(page, 'Excluir'));
  await press(page, button(page, 'Este e os seguintes'));
  await expect(chips(page, 'Pilates')).toHaveCount(2);
  await expect(chips(page, 'Pilates especial')).toHaveCount(1);
});

test('compromisso de dia inteiro com vários dias vira uma barra', async ({ page }) => {
  await openApp(page);
  await press(page, button(page, 'Novo compromisso'));
  await field(page, 'Título').fill('Viagem');
  await press(
    page,
    page.getByRole('switch', { name: 'Dia inteiro' }).filter({ visible: true }).first(),
  );
  await field(page, 'Data de início').fill(monthDay(11));
  await field(page, 'Data de fim').fill(monthDay(13));
  await press(page, button(page, 'Salvar'));
  await expect(chips(page, 'Viagem').first()).toBeVisible();
  await selectDay(page, monthDay(12));
  await expect(text(page, 'Dia inteiro')).toBeVisible();
});

test('navega entre meses e volta para hoje', async ({ page }) => {
  await openApp(page);
  await press(page, button(page, 'Próximo'));
  await expect(button(page, 'Hoje')).toBeVisible();
  await press(page, button(page, 'Hoje'));
  await expect(button(page, 'Hoje')).toBeHidden();
});
