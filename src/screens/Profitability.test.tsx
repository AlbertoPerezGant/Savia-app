import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderScreen } from '../test/render';
import { Profitability } from './Profitability';

describe('Profitability', () => {
  it('shows the average and the parcels, best first', async () => {
    renderScreen(<Profitability />);

    expect(await screen.findByRole('heading', { name: 'Rentabilidad' })).toBeInTheDocument();
    expect(screen.getByText('767 €/ha')).toBeInTheDocument();
    expect(screen.getByText('Margen 5.600 € sobre 7,3 ha')).toBeInTheDocument();
    expect(screen.getByText(/datos de ejemplo/)).toBeInTheDocument();

    const names = ['Parcela Norte', 'Parcela del Pozo', 'Era Alta'].map((name) => screen.getByText(name));
    for (let i = 1; i < names.length; i++) {
      expect(names[i - 1].compareDocumentPosition(names[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });
});
