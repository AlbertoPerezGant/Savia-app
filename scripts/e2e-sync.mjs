// Runs the sync tests against the local Supabase, passing its URL and public
// (anon) key to the build. Start it first with `npx supabase start`.
import { execFileSync } from 'node:child_process';

const status = execFileSync('npx', ['supabase', 'status', '-o', 'env'], { encoding: 'utf8' });
const value = (name) => status.match(new RegExp(`^${name}="?([^"\\n]+)"?$`, 'm'))?.[1];
const url = value('API_URL');
const anonKey = value('ANON_KEY');
if (!url || !anonKey) throw new Error('Local Supabase is not running: start it with `npx supabase start`.');

execFileSync('npx', ['playwright', 'test', '--config', 'playwright.sync.config.ts', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: { ...process.env, VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: anonKey },
});
