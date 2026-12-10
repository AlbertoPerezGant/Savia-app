import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { sampleData } from '../data/sample';
import { renderScreen } from '../test/render';
import { FarmForm } from './FarmForm';
import { ParcelForm } from './ParcelForm';

const [collado, solana] = sampleData.farms;
const norte = collado.parcels[0];

describe('FarmForm', () => {
  it('adds a farm and opens it', async () => {
    const user = userEvent.setup();
    const { repositories } = renderScreen(<FarmForm />, { path: '/fincas/nueva', pattern: '/fincas/nueva' });

    await user.type(await screen.findByLabelText('Nombre'), 'Los Olivares');
    await user.click(screen.getByRole('button', { name: 'Guardar finca' }));

    const route = await screen.findByText(/^Ruta \/fincas\//);
    const farm = (await repositories.farms.list()).find((f) => f.name === 'Los Olivares');
    expect(route).toHaveTextContent(`Ruta /fincas/${farm?.id}`);
  });

  it('renames a farm', async () => {
    const user = userEvent.setup();
    const { repositories } = renderScreen(<FarmForm />, {
      path: `/fincas/${solana.id}/editar`,
      pattern: '/fincas/:farmId/editar',
    });

    const name = await screen.findByLabelText('Nombre');
    expect(name).toHaveValue('La Solana');
    await user.clear(name);
    await user.click(screen.getByRole('button', { name: 'Guardar finca' }));
    expect(screen.getByText('Escribe el nombre de la finca')).toBeInTheDocument();

    await user.type(name, 'La Solana Baja');
    await user.click(screen.getByRole('button', { name: 'Guardar finca' }));
    expect(await screen.findByText(`Ruta /fincas/${solana.id}`)).toBeInTheDocument();
    expect((await repositories.farms.get(solana.id))?.name).toBe('La Solana Baja');
  });
});

describe('ParcelForm', () => {
  const pattern = '/fincas/:farmId/parcelas/:parcelId';

  it('edits a parcel, starting from its values', async () => {
    const user = userEvent.setup();
    const { repositories } = renderScreen(<ParcelForm />, {
      path: `/fincas/${collado.id}/parcelas/${norte.id}`,
      pattern,
    });

    const area = await screen.findByLabelText('Superficie (ha)');
    expect(area).toHaveValue('2,4');
    expect(screen.getByRole('button', { name: 'Secano' })).toHaveAttribute('aria-pressed', 'true');

    await user.clear(area);
    await user.type(area, '2,55');
    await user.click(screen.getByRole('button', { name: 'Riego' }));
    await user.click(screen.getByRole('button', { name: 'Guardar parcela' }));

    expect(await screen.findByText(`Ruta /fincas/${collado.id}`)).toBeInTheDocument();
    expect(await repositories.parcels.get(norte.id)).toMatchObject({ areaM2: 25_500, irrigation: 'irrigated' });
  });

  it('adds a parcel and checks the numbers', async () => {
    const user = userEvent.setup();
    const { repositories } = renderScreen(<ParcelForm />, {
      path: `/fincas/${solana.id}/parcelas/nueva`,
      pattern: '/fincas/:farmId/parcelas/nueva',
    });

    await user.type(await screen.findByLabelText('Nombre'), 'Los Llanos');
    await user.type(screen.getByLabelText('Olivos'), '12,5');
    await user.click(screen.getByRole('button', { name: 'Guardar parcela' }));
    expect(screen.getByText('Escribe la superficie en hectáreas, como 4,2')).toBeInTheDocument();
    expect(screen.getByText('Escribe el número de olivos, sin decimales')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Superficie (ha)'), '1,5');
    await user.clear(screen.getByLabelText('Olivos'));
    await user.type(screen.getByLabelText('Olivos'), '180');
    await user.click(screen.getByRole('button', { name: 'Guardar parcela' }));

    expect(await screen.findByText(`Ruta /fincas/${solana.id}`)).toBeInTheDocument();
    const farm = await repositories.farms.get(solana.id);
    expect(farm?.parcels.at(-1)).toMatchObject({ name: 'Los Llanos', areaM2: 15_000, treeCount: 180 });
  });

  it('redirects from a parcel of another farm', async () => {
    renderScreen(<ParcelForm />, { path: `/fincas/${solana.id}/parcelas/${norte.id}`, pattern });
    expect(await screen.findByText(`Ruta /fincas/${solana.id}`)).toBeInTheDocument();
  });
});
