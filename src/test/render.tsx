import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { RepositoriesContext } from '../data/repositories/context';
import { createMemoryRepositories } from '../data/repositories/memory';

/** Renders a screen at `path`, matched by `pattern`, with the sample data. */
export function renderScreen(screen: ReactElement, { path = '/', pattern = '*' } = {}) {
  return render(
    <RepositoriesContext value={createMemoryRepositories()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={pattern} element={screen} />
          <Route path="*" element={<p>Redirigido</p>} />
        </Routes>
      </MemoryRouter>
    </RepositoriesContext>,
  );
}
