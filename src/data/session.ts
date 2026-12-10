// Puts the data layer together. With VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
// set, people sign in and the phone syncs with their household; without them the
// app runs in local mode, as in v0.3.

import { createClient } from '@supabase/supabase-js';
import { createLocalAccount } from './account/local';
import { createSupabaseAccount } from './account/supabase';
import type { Account } from './account/types';
import { SaviaDb } from './db';
import { createRepositories } from './repositories';
import type { Repositories } from './repositories/types';
import type { Database } from './sync/database.types';
import { createSyncService, type SyncService } from './sync/service';
import { createSupabaseRemote } from './sync/supabaseRemote';

export type Session = { repositories: Repositories; account: Account; sync: SyncService | null };

export function createSession(
  url = import.meta.env.VITE_SUPABASE_URL,
  anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY,
): Session {
  const db = new SaviaDb();
  const repositories = createRepositories(db);
  if (!url || !anonKey) return { repositories, account: createLocalAccount(), sync: null };

  const client = createClient<Database>(url, anonKey);
  const account = createSupabaseAccount(client, db);
  return { repositories, account, sync: createSyncService(db, createSupabaseRemote(client), account) };
}
