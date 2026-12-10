import { expect, test, type Browser, type Page } from '@playwright/test';

// v0.4 exit criterion: two phones register works without connection and, back
// online, both end up with every work, without losing or repeating any.

const password = 'savia-ejemplo-1';
const run = Date.now().toString(36);

async function phone(browser: Browser) {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.on('dialog', (dialog) => dialog.accept());
  return { context, page };
}

async function fill(page: Page, fields: Record<string, string>) {
  for (const [label, value] of Object.entries(fields)) await page.getByLabel(label, { exact: true }).fill(value);
}

/** Photos in the phone's database. */
const photoCount = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const open = indexedDB.open('savia');
        open.onsuccess = () => {
          const count = open.result.transaction('photos').objectStore('photos').count();
          count.onsuccess = () => resolve(count.result);
        };
      }),
  );

async function expectSynced(page: Page) {
  await page.getByRole('link', { name: 'Mapa', exact: true }).click();
  await expect(page.getByText('Sincronizado')).toBeVisible({ timeout: 20_000 });
}

test('two phones register works offline and converge', async ({ browser }) => {
  const ana = await phone(browser);
  const luis = await phone(browser);

  // Ana creates the household, clears the sample data and adds a farm.
  await ana.page.goto('/registro');
  await fill(ana.page, {
    'Nombre de la familia': 'Familia de prueba',
    'Tu nombre': 'Ana',
    'Correo electrónico': `ana-${run}@example.test`,
    Contraseña: password,
  });
  await ana.page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(ana.page).toHaveURL('/fincas');

  await ana.page.getByRole('link', { name: 'Ajustes', exact: true }).click();
  await ana.page.getByRole('button', { name: 'Borrar datos de ejemplo' }).click();
  await ana.page.getByRole('link', { name: 'Mapa', exact: true }).click();
  await ana.page.getByRole('link', { name: 'Añadir finca' }).click();
  await fill(ana.page, { Nombre: 'Los Olivares' });
  await ana.page.getByRole('button', { name: 'Guardar finca' }).click();
  await ana.page.getByRole('link', { name: 'Añadir parcela' }).click();
  await fill(ana.page, { Nombre: 'La Vega', 'Superficie (ha)': '3,2', Olivos: '400' });
  await ana.page.getByRole('button', { name: 'Guardar parcela' }).click();
  await expect(ana.page.getByText('3,2 ha · 400 olivos')).toBeVisible();
  const farmUrl = new URL(ana.page.url()).pathname;
  await expectSynced(ana.page);

  // She invites Luis, who creates his account with the code.
  await ana.page.getByRole('link', { name: 'Ajustes', exact: true }).click();
  await ana.page.getByRole('link', { name: /^Miembros/ }).click();
  await ana.page.getByRole('button', { name: 'Crear código de invitación' }).click();
  const code = (await ana.page.locator('.invite-code').textContent())!;

  await luis.page.goto('/');
  await luis.page.getByRole('link', { name: 'Entrar con código de invitación' }).click();
  await fill(luis.page, {
    'Código de invitación': code.toLowerCase(),
    'Tu nombre': 'Luis',
    'Correo electrónico': `luis-${run}@example.test`,
    Contraseña: password,
  });
  await luis.page.getByRole('button', { name: 'Crear cuenta y unirme' }).click();
  await expect(luis.page).toHaveURL('/fincas');
  await expect(luis.page.getByRole('link', { name: /^Los Olivares/ })).toBeVisible({ timeout: 20_000 });
  await ana.page.reload();
  await expect(ana.page.getByText('Luis')).toBeVisible();

  // Both register works without connection.
  for (const [who, notes] of [
    [ana, 'Poda de Ana sin cobertura'],
    [luis, 'Riego de Luis sin cobertura'],
    [luis, 'Abonado de Luis sin cobertura'],
  ] as const) {
    await who.page.goto(`/campana/labor?finca=${farmUrl.split('/')[2]}`);
    await who.context.setOffline(true);
    await fill(who.page, { 'Coste (€)': '10', Notas: notes });
    if (who === ana) {
      await ana.page.getByLabel('Añadir foto').setInputFiles({
        name: 'poda.png',
        mimeType: 'image/png',
        buffer: Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
          'base64',
        ),
      });
    }
    await who.page.getByRole('button', { name: 'Guardar labor' }).click();
    await expect(who.page.getByText(notes)).toBeVisible();
  }
  await ana.context.setOffline(true);
  await ana.page.getByRole('link', { name: 'Mapa', exact: true }).click();
  await expect(ana.page.getByText('Sin conexión')).toBeVisible();

  // Back online, each phone sends its works and, on opening again, gets the others'.
  await ana.context.setOffline(false);
  await luis.context.setOffline(false);
  await expectSynced(ana.page);
  await expectSynced(luis.page);
  for (const { page } of [ana, luis]) {
    await page.goto(`${farmUrl}/labores`);
    for (const notes of ['Poda de Ana', 'Riego de Luis', 'Abonado de Luis']) {
      await expect(page.getByText(`${notes} sin cobertura`)).toHaveCount(1, { timeout: 20_000 });
    }
  }
  // Ana's photo went through Storage to Luis's phone.
  await expect.poll(() => photoCount(luis.page), { timeout: 20_000 }).toBe(1);

  // Signing out deletes the household's data from the phone.
  await luis.page.getByRole('link', { name: 'Ajustes', exact: true }).click();
  await luis.page.getByRole('button', { name: /^Cerrar sesión/ }).click();
  await expect(luis.page).toHaveURL('/');
  await luis.page.goto('/fincas');
  await expect(luis.page).toHaveURL('/');
});
