import { expect, test } from '@playwright/test';

test('clear the sample data, add a real farm with a parcel and register a work on it', async ({ page }) => {
  page.on('dialog', (dialog) => dialog.accept());

  await page.goto('/ajustes');
  await page.getByRole('button', { name: 'Borrar datos de ejemplo' }).click();
  await expect(page.getByRole('status')).toContainText('Datos de ejemplo borrados');

  await page.getByRole('link', { name: 'Mapa' }).click();
  await expect(page.getByText('Todavía no hay fincas')).toBeVisible();
  await page.getByRole('link', { name: 'Añadir finca' }).click();
  await page.getByLabel('Nombre').fill('Los Olivares');
  await page.getByRole('button', { name: 'Guardar finca' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Finca Los Olivares' })).toBeVisible();

  await page.getByRole('link', { name: 'Añadir parcela' }).click();
  await page.getByLabel('Nombre').fill('La Vega');
  await page.getByLabel('Superficie (ha)').fill('3,2');
  await page.getByLabel('Olivos').fill('400');
  await page.getByRole('button', { name: 'Guardar parcela' }).click();
  await expect(page.getByText('3,2 ha · 400 olivos')).toBeVisible();

  await page.getByRole('link', { name: 'Labores de la finca' }).click();
  await expect(page.getByText('Todavía no hay labores en esta finca.')).toBeVisible();
  await page.getByRole('link', { name: 'Registrar labor en Los Olivares' }).click();
  await page.getByLabel('Coste (€)').fill('120');
  await page.getByRole('button', { name: 'Guardar labor' }).click();

  await expect(page.getByText('La Vega, toda · 120 €')).toBeVisible();
  await expect(page.getByText('Datos de ejemplo')).toHaveCount(0);
});

test('export a copy and import it into an empty phone', async ({ page, browser }) => {
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto('/ajustes');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar copia' }).click();
  const file = await (await download).path();

  const fresh = await browser.newPage();
  fresh.on('dialog', (dialog) => dialog.accept());
  await fresh.goto('/ajustes');
  await fresh.getByRole('button', { name: 'Borrar datos de ejemplo' }).click();
  await expect(fresh.getByRole('status')).toContainText('borrados');
  await fresh.getByLabel('Importar copia').setInputFiles(file);
  await expect(fresh.getByRole('status')).toContainText('Copia importada: 2 fincas · 3 parcelas · 4 labores · 0 fotos');
  await fresh.close();
});
