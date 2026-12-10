interface ImportMetaEnv {
  /** The Supabase project's URL. Without it, the app runs in local mode. */
  readonly VITE_SUPABASE_URL?: string;
  /** The public (anon) key. Safe in the client: row level security protects the data. */
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
