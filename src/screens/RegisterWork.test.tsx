import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { sampleData } from '../data/sample';
import { renderScreen } from '../test/render';
import { RegisterWork } from './RegisterWork';

const [collado, solana] = sampleData.farms;

describe('RegisterWork', () => {
  it('saves a work and opens the farm’s works', async () => {
    const user = userEvent.setup();
    const { repositories } = renderScreen(<RegisterWork />, { path: '/campana/labor', pattern: '/campana/labor' });

    await user.click(await screen.findByRole('button', { name: 'Abonado' }));
    await user.clear(screen.getByLabelText('Fecha'));
    await user.type(screen.getByLabelText('Fecha'), '09/12/2026');
    await user.type(screen.getByLabelText('Coste (€)'), '96,50');
    await user.type(screen.getByLabelText('Notas'), 'Abono de fondo');
    await user.click(screen.getByRole('button', { name: 'Guardar labor' }));

    expect(await screen.findByText(`Ruta /fincas/${collado.id}/labores`)).toBeInTheDocument();
    const [latest] = await repositories.works.list({ farmId: collado.id });
    expect(latest).toMatchObject({
      title: 'Abonado',
      type: 'fertilizing',
      date: '2026-12-09',
      costCents: 9650,
      notes: 'Abono de fondo',
    });
  });

  it('shows what to fix and saves nothing', async () => {
    const user = userEvent.setup();
    const { repositories } = renderScreen(<RegisterWork />);
    const before = (await repositories.works.list()).length;

    await user.clear(await screen.findByLabelText('Fecha'));
    await user.type(screen.getByLabelText('Fecha'), '31/02/2026');
    await user.type(screen.getByLabelText('Coste (€)'), 'mucho');
    await user.click(screen.getByRole('button', { name: 'Guardar labor' }));

    expect(screen.getByText('Escribe la fecha como dd/mm/aaaa')).toBeInTheDocument();
    expect(screen.getByLabelText('Fecha')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Escribe el coste en euros, como 180 o 96,50')).toBeInTheDocument();
    expect(await repositories.works.list()).toHaveLength(before);
  });

  it('starts on the farm it was opened from', async () => {
    renderScreen(<RegisterWork />, { path: `/campana/labor?finca=${solana.id}`, pattern: '/campana/labor' });
    expect(await screen.findByLabelText('Finca · Parcela')).toHaveValue(solana.parcels[0].id);
  });

  it('asks for a farm first when there is none', async () => {
    const { repositories } = renderScreen(<RegisterWork />);
    await repositories.sampleData.clear();
    expect(await screen.findByText(/añade antes una finca/)).toBeInTheDocument();
  });
});
