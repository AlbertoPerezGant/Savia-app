import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AccountContext } from '../data/account/context';
import { createLocalAccount } from '../data/account/local';
import type { Account } from '../data/account/types';
import { RepositoriesContext } from '../data/repositories/context';
import type { Repositories } from '../data/repositories/types';
import { testRepositories } from './db';

type Options = { path?: string; pattern?: string; repositories?: Repositories; account?: Account };

/**
 * Renders a screen at `path`, matched by `pattern`, over a fresh database with the
 * sample data, in local mode unless an account is given. Any other route renders
 * its path, so tests can check where a redirect or a save went.
 */
export function renderScreen(
  screen: ReactElement,
  { path = '/', pattern = '*', repositories = testRepositories(), account = createLocalAccount() }: Options = {},
) {
  return {
    repositories,
    ...render(
      <RepositoriesContext value={repositories}>
        <AccountContext value={account}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path={pattern} element={screen} />
              <Route path="*" element={<Location />} />
            </Routes>
          </MemoryRouter>
        </AccountContext>
      </RepositoriesContext>,
    ),
  };
}

function Location() {
  return <p>Ruta {useLocation().pathname}</p>;
}
