import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { sampleData } from '../data/sample';
import { renderScreen } from '../test/render';
import { Tree } from './Tree';

const pattern = '/fincas/:farmId/olivos/:treeId';
const farm = sampleData.farms[0];
const tree = sampleData.trees.find((t) => t.farmId === farm.id && t.history?.length)!;

describe('Tree', () => {
  it('shows the tree and its history', async () => {
    renderScreen(<Tree />, { path: `/fincas/${farm.id}/olivos/${tree.id}`, pattern });

    expect(await screen.findByRole('heading', { name: `Olivo nº ${tree.number}` })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Historial' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(tree.history!.length);
  });

  it('redirects when the tree does not exist', async () => {
    renderScreen(<Tree />, { path: `/fincas/${farm.id}/olivos/no-existe`, pattern });

    expect(await screen.findByText(`Ruta /fincas/${farm.id}/olivos`)).toBeInTheDocument();
  });

  it('redirects when the tree belongs to another farm', async () => {
    const other = sampleData.farms[1];
    renderScreen(<Tree />, { path: `/fincas/${other.id}/olivos/${tree.id}`, pattern });

    expect(await screen.findByText(`Ruta /fincas/${other.id}/olivos`)).toBeInTheDocument();
  });
});
