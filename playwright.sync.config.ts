import { defineConfig, devices } from '@playwright/test';

// Sync tests: the built app against the local Supabase (`npx supabase start`).
// `npm run e2e:sync` reads its URL and public key from `supabase status`.
const port = 4174;
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: 'e2e/sync',
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-sync' }]] : 'list',
  timeout: 90_000,
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  },
  webServer: {
    command: `npx vite build --outDir dist-sync && npx vite preview --outDir dist-sync --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
});
