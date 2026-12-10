import { createContext, useContext } from 'react';
import type { Repositories } from './types';

/** Provide with `<RepositoriesContext value={repositories}>` at the root (and in tests). */
export const RepositoriesContext = createContext<Repositories | null>(null);

export function useRepositories(): Repositories {
  const repositories = useContext(RepositoriesContext);
  if (!repositories) throw new Error('useRepositories needs a RepositoriesContext above it');
  return repositories;
}
