import { expect, test } from '@playwright/test';

// Sample data ids (src/data/sample.ts).
const elCollado = '81f47867-36c2-4805-a90c-f9f04ed57be4';
const tree12 = 'db4f1f4f-dd9b-40a9-a2de-cbd4c40a2344';
const parcelaNorte = 'af15e72f-6542-4ae2-b883-688361f9db00';

const routes: [path: string, heading: string][] = [
  ['/', 'Savia'],
  ['/registro', 'Crear cuenta'],
  ['/unirse', 'Entrar con código'],
  ['/recuperar', 'Recuperar contraseña'],
  ['/nueva-contrasena', 'Nueva contraseña'],
  ['/fincas', 'Mis fincas'],
  [`/fincas/${elCollado}`, 'Finca El Collado'],
  [`/fincas/${elCollado}/mapa`, 'Mapa y capas'],
  [`/fincas/${elCollado}/olivos`, 'Olivos'],
  [`/fincas/${elCollado}/olivos/${tree12}`, 'Olivo nº 12'],
  [`/fincas/${elCollado}/labores`, 'Labores'],
  ['/fincas/nueva', 'Nueva finca'],
  [`/fincas/${elCollado}/editar`, 'Editar finca'],
  [`/fincas/${elCollado}/parcelas/nueva`, 'Nueva parcela'],
  [`/fincas/${elCollado}/parcelas/${parcelaNorte}`, 'Editar parcela'],
  ['/campana', 'Campaña'],
  ['/campana/labor', 'Nueva labor'],
  ['/campana/dictar', 'Dictar labor'],
  ['/campana/vale', 'Vale de báscula'],
  ['/campana/partes', 'Partes de trabajo'],
  ['/campana/insumos', 'Insumos'],
  ['/dashboards', 'Dashboards'],
  ['/dashboards/rentabilidad', 'Rentabilidad'],
  ['/dashboards/reparto', 'Reparto familiar'],
  ['/ajustes', 'Ajustes'],
  ['/ajustes/documentos', 'Documentos'],
];

for (const [path, heading] of routes) {
  test(`${path} shows «${heading}»`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));

    await page.goto(path);

    await expect(page.getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, 'no horizontal scroll').toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('an unknown farm redirects to the farm list', async ({ page }) => {
  await page.goto('/fincas/no-existe');
  await expect(page).toHaveURL('/fincas');
});

test('from login to a tree and back through the tab bar', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page).toHaveURL('/fincas');

  await page.getByRole('link', { name: /^El Collado/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Finca El Collado' })).toBeVisible();
  await page.getByRole('link', { name: 'Olivos', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Olivos' })).toBeVisible();

  await page
    .getByRole('link', { name: /\b12\b/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Olivo nº 12' })).toBeVisible();

  await page.getByRole('link', { name: 'Campaña' }).click();
  await expect(page).toHaveURL('/campana');
  await expect(page.getByRole('link', { name: 'Campaña' })).toHaveAttribute('aria-current', 'page');
});
