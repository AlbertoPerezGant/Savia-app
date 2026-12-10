// Runs the synchroniser while someone is signed in to a household: at start, when
// the network comes back, a moment after each change and every minute. It also
// counts the changes waiting in the outbox, for the badge in «Mis fincas».

import { liveQuery } from 'dexie';
import type { Account } from '../account/types';
import type { SaviaDb } from '../db';
import { createSyncEngine, type SyncEngine } from './engine';
import type { RemoteApi } from './remote';

export type SyncState = { pending: number; syncing: boolean };

export type SyncService = {
  getState(): SyncState;
  subscribe(listener: () => void): () => void;
};

const everyMs = 60_000;
const afterChangeMs = 2_000;

export function createSyncService(db: SaviaDb, remote: RemoteApi, account: Account): SyncService {
  let state: SyncState = { pending: 0, syncing: false };
  const listeners = new Set<() => void>();
  const set = (next: Partial<SyncState>) => {
    state = { ...state, ...next };
    listeners.forEach((listener) => listener());
  };

  let engine: SyncEngine | null = null;
  let householdId: string | null = null;
  let soon: ReturnType<typeof setTimeout> | undefined;

  async function run() {
    if (!engine || !navigator.onLine) return;
    set({ syncing: true });
    try {
      await engine.sync();
    } catch {
      // The outbox keeps the changes; the next run tries again.
    } finally {
      set({ syncing: false });
    }
  }

  function follow() {
    const current = account.getState();
    const next = current.status === 'ready' ? current.householdId : null;
    if (next === householdId) return;
    householdId = next;
    engine = next ? createSyncEngine({ db, remote, householdId: next }) : null;
    void run();
  }

  account.subscribe(follow);
  follow();
  window.addEventListener('online', () => void run());
  setInterval(() => void run(), everyMs);
  liveQuery(() => db.outbox.count()).subscribe((pending) => {
    if (pending > state.pending) {
      clearTimeout(soon);
      soon = setTimeout(() => void run(), afterChangeMs);
    }
    set({ pending });
  });

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
