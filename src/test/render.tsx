import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { RepositoriesContext } from '../data/repositories/context';
import type { Repositories } from '../data/repositories/types';
import { testRepositories } from './db';

type Options = { path?: string; pattern?: string; repositories?: Repositories };

/**
 * Renders a screen at `path`, matched by `pattern`, over a fresh database with the
 * sample data. Any other route renders its path, so tests can check where a
 * redirect or a save went.
 */
export function renderScreen(
  screen: ReactElement,
  { path = '/', pattern = '*', repositories = testRepositories() }: Options = {},
) {
  return {
    repositories,
    ...render(
      <RepositoriesContext value={repositories}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path={pattern} element={screen} />
            <Route path="*" element={<Location />} />
          </Routes>
        </MemoryRouter>
      </RepositoriesContext>,
    ),
  };
}

function Location() {
  return <p>Ruta {useLocation().pathname}</p>;
}
