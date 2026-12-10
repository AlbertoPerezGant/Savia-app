import { expect, test } from '@playwright/test';

// v0.3 exit criterion: in airplane mode a work is registered, the app is closed and
// opened again, and the work is still there.
test('a work saved offline survives closing and reopening the app', async ({ context, page }) => {
  await page.goto('/fincas');
  // The service worker caches the app on the first visit and takes over on the next load.
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  await context.setOffline(true);
  await page.goto('/campana/labor');
  await expect(page.getByText('Sin conexión · se guardará en el móvil')).toBeVisible();
  await page.getByRole('button', { name: 'Tratamiento' }).click();
  await page.getByLabel('Coste (€)').fill('45');
  await page.getByLabel('Notas').fill('Cobre contra el repilo, sin cobertura');
  await page.getByRole('button', { name: 'Guardar labor' }).click();
  await expect(page.getByText('Cobre contra el repilo, sin cobertura')).toBeVisible();

  await page.close();
  const reopened = await context.newPage();
  await reopened.goto('/campana');
  await expect(reopened.getByText('Tratamiento').first()).toBeVisible();
  await reopened.getByRole('link', { name: 'Mapa' }).click();
  await reopened.getByRole('link', { name: /^El Collado/ }).click();
  await reopened.getByRole('link', { name: 'Labores de la finca' }).click();
  await expect(reopened.getByText('Cobre contra el repilo, sin cobertura')).toBeVisible();
});

test('the app can be installed', async ({ page }) => {
  await page.goto('/');
  const manifest = await page.evaluate(async () => {
    const href = document.querySelector('link[rel="manifest"]')?.getAttribute('href');
    return href && (await fetch(href)).json();
  });
  expect(manifest).toMatchObject({ name: 'Savia', display: 'standalone', lang: 'es-ES' });
  expect(manifest.icons.map((icon: { purpose?: string }) => icon.purpose ?? 'any')).toContain('maskable');
});
