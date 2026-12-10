// What the synchroniser needs from the server. The Supabase implementation is in
// supabaseRemote.ts; tests use an in-memory one (src/test/fakeRemote.ts).

import type { SyncedTable } from '../db';
import type { RemoteInsert, RemoteRow } from './rows';

export interface RemoteApi {
  /**
   * Inserts or updates rows by id. The server keeps the newer of the stored and
   * the incoming row (by updated_at), so sending a row twice is harmless.
   */
  upsert<T extends SyncedTable>(table: T, rows: RemoteInsert<T>[]): Promise<void>;
  /** Rows whose synced_at is at or after `since` (all of them when null), oldest first. */
  changesSince<T extends SyncedTable>(table: T, since: string | null, limit: number): Promise<RemoteRow<T>[]>;
  /** Stores a photo's image; uploading the same path again replaces it. */
  uploadPhoto(path: string, blob: Blob): Promise<void>;
  downloadPhoto(path: string): Promise<Blob>;
}
