import { useLiveQuery } from 'dexie-react-hooks';
import type { DependencyList } from 'react';
import { useRepositories } from './repositories/context';
import type { Repositories } from './repositories/types';

const sameDeps = (a: DependencyList, b: DependencyList) =>
  a.length === b.length && a.every((value, i) => Object.is(value, b[i]));

/**
 * Loads data from the repositories and keeps it live: when a write changes a table
 * the load read, it runs again and the screen re-renders (Dexie's useLiveQuery).
 * Returns undefined until the data arrives, and again while it reloads after `deps`
 * change, so a screen never shows another item's data.
 */
export function useQuery<T>(load: (repositories: Repositories) => Promise<T>, deps: DependencyList): T | undefined {
  const repositories = useRepositories();
  const result = useLiveQuery(
    async () => ({ deps, value: await load(repositories) }),
    // `load` is a new function on every render; `deps` says when to reload.
    [repositories, ...deps],
  );
  if (!result || !sameDeps(result.deps, deps)) return undefined;
  return result.value;
}
