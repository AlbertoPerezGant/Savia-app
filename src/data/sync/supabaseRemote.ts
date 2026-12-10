import type { SupabaseClient } from '@supabase/supabase-js';
import type { SyncedTable } from '../db';
import type { Database } from './database.types';
import type { RemoteApi } from './remote';
import type { RemoteInsert, RemoteRow } from './rows';

const bucket = 'photos';

/** The synchroniser's server: tables through PostgREST, photos in Storage. RLS limits both to the household. */
export function createSupabaseRemote(client: SupabaseClient<Database>): RemoteApi {
  return {
    async upsert<T extends SyncedTable>(table: T, rows: RemoteInsert<T>[]) {
      // Untyped on purpose: one call serves the four tables.
      const { error } = await (client.from(table) as ReturnType<SupabaseClient['from']>).upsert(rows, {
        onConflict: 'id',
        ignoreDuplicates: false,
        defaultToNull: false,
      });
      if (error) throw error;
    },
    async changesSince<T extends SyncedTable>(table: T, since: string | null, limit: number) {
      let query = (client.from(table) as ReturnType<SupabaseClient['from']>).select('*');
      if (since) query = query.gte('synced_at', since);
      const { data, error } = await query.order('synced_at').limit(limit);
      if (error) throw error;
      return data as RemoteRow<T>[];
    },
    async uploadPhoto(path, blob) {
      const { error } = await client.storage.from(bucket).upload(path, blob, {
        upsert: true,
        contentType: blob.type || 'image/jpeg',
      });
      if (error) throw error;
    },
    async downloadPhoto(path) {
      const { data, error } = await client.storage.from(bucket).download(path);
      if (error) throw error;
      return data;
    },
  };
}
