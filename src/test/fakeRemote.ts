// An in-memory server for sync tests. It behaves like the Supabase migration where
// it matters: upserts by id, last write wins by updated_at, synced_at set from the
// server's clock on every accepted write, and photos stored by path.

import type { SyncedTable } from '../data/db';
import type { RemoteApi } from '../data/sync/remote';
import type { RemoteInsert, RemoteRow } from '../data/sync/rows';

type AnyRow = RemoteRow<SyncedTable>;

export type FakeRemote = RemoteApi & {
  rows<T extends SyncedTable>(table: T): RemoteRow<T>[];
  /** While false, every call fails as if there were no network. */
  online: boolean;
};

export function createFakeRemote(): FakeRemote {
  const tables = new Map<SyncedTable, Map<string, AnyRow>>();
  const photos = new Map<string, Blob>();
  let clock = Date.UTC(2026, 11, 1);
  const table = (name: SyncedTable) => tables.get(name) ?? tables.set(name, new Map()).get(name)!;

  const remote: FakeRemote = {
    online: true,
    rows: <T extends SyncedTable>(name: T) => [...table(name).values()] as RemoteRow<T>[],
    async upsert<T extends SyncedTable>(name: T, rows: RemoteInsert<T>[]) {
      if (!remote.online) throw new Error('offline');
      for (const row of rows) {
        const stored = table(name).get(row.id);
        if (stored && new Date(row.updated_at) < new Date(stored.updated_at)) continue;
        const synced_at = new Date(++clock).toISOString();
        table(name).set(row.id, { deleted_at: null, ...stored, ...row, synced_at } as AnyRow);
      }
    },
    async changesSince<T extends SyncedTable>(name: T, since: string | null, limit: number) {
      if (!remote.online) throw new Error('offline');
      return remote
        .rows(name)
        .filter((row) => since === null || row.synced_at >= since)
        .sort((a, b) => a.synced_at.localeCompare(b.synced_at))
        .slice(0, limit);
    },
    async uploadPhoto(path, blob) {
      if (!remote.online) throw new Error('offline');
      photos.set(path, blob);
    },
    async downloadPhoto(path) {
      if (!remote.online) throw new Error('offline');
      const blob = photos.get(path);
      if (!blob) throw new Error(`No photo at ${path}`);
      return blob;
    },
  };
  return remote;
}
