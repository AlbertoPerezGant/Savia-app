import { createContext, useContext, useSyncExternalStore } from 'react';
import { useOnline } from '../../hooks/useOnline';
import type { SyncService } from './service';
import { syncBadge, type SyncBadge } from './status';

/** The running synchroniser, or null in local mode. */
export const SyncContext = createContext<SyncService | null>(null);

const noService = { subscribe: () => () => {}, getState: () => null };

/** Changes waiting to be sent: null in local mode. */
export function usePendingChanges(): number | null {
  const service = useContext(SyncContext) ?? noService;
  return useSyncExternalStore(service.subscribe, service.getState)?.pending ?? null;
}

export function useSyncBadge(): SyncBadge {
  return syncBadge({ online: useOnline(), pending: usePendingChanges() });
}
