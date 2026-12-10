import { useEffect, useState, type DependencyList } from 'react';
import { useRepositories } from './repositories/context';
import type { Repositories } from './repositories/types';

type State<T> = { deps: DependencyList; value: T } | { deps: DependencyList; error: unknown };

const sameDeps = (a: DependencyList, b: DependencyList) =>
  a.length === b.length && a.every((value, i) => Object.is(value, b[i]));

/**
 * Loads data from the repositories. Returns undefined until it arrives, and again
 * while it reloads after `deps` change, so a screen never shows another item's data.
 * A failed load is thrown during render, for an error boundary to catch.
 */
export function useQuery<T>(load: (repositories: Repositories) => Promise<T>, deps: DependencyList): T | undefined {
  const repositories = useRepositories();
  const [state, setState] = useState<State<T>>();

  useEffect(() => {
    let current = true;
    load(repositories).then(
      (value) => current && setState({ deps, value }),
      (error: unknown) => current && setState({ deps, error }),
    );
    return () => {
      current = false;
    };
    // `load` is a new function on every render; `deps` says when to reload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repositories, ...deps]);

  if (!state || !sameDeps(state.deps, deps)) return undefined;
  if ('error' in state) throw state.error;
  return state.value;
}
