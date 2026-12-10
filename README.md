# Savia

Mobile-first web app for managing the family's olive farms, in Spanish. It is built from
the "Savia — Mockups PoC" design canvas. It installs as a PWA and works offline: farms,
parcels and works are saved on the phone (IndexedDB). It starts with sample data, which can
be cleared from Ajustes; the screens not yet backed by real data keep showing samples.

With Supabase configured, people sign in, belong to a household (admins invite with a
one-time code) and every phone syncs with it. Without it, the app runs in local mode: no
accounts, data only on the phone.

## Run

```bash
npm install
npm run dev
```

`npm run build` type-checks and builds into `dist/`. Checks, as CI runs them:

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run e2e
```

`npm run e2e` needs Playwright's Chromium once: `npx playwright install chromium`.

### Supabase (local)

Needs Docker. Copy `.env.example` to `.env.local` and fill in the values that
`npx supabase status` prints after:

```bash
npx supabase start   # first run downloads the images
npm run db:test      # row level security tests (pgTAP)
npm run e2e:sync     # two phones syncing through the built app
```

The seed has two made-up users; see [supabase/README.md](supabase/README.md).

`npm install` also enables the git hook in `.githooks/`, which stops a commit that carries
files `.gitignore` should cover.

## Docs

- [ROADMAP.md](ROADMAP.md): plan from this prototype to 1.0 (in Spanish)
- [docs/arquitectura.html](docs/arquitectura.html): target architecture; open it in a browser
- [AGENTS.md](AGENTS.md): guide for coding agents; Claude Code loads it through `CLAUDE.md`

## Structure

- `src/styles/tokens.css`: colours, type, radii and spacing from the design
- `src/styles/app.css`: component and layout classes
- `src/components/`: shared UI (header, tab bar, page title, nav row, card, chips, badge, fields, buttons, progress bar, maps, logo)
- `src/screens/`: one file per screen
- `src/domain/`: domain types, Spanish labels and pure rules (profitability, shares, alerts)
- `src/lib/format.ts`: es-ES formatting of numbers, money, areas and dates
- `src/data/db.ts`: the phone's database (Dexie), with the outbox the synchroniser sends
- `src/data/sync/`: the synchroniser (push the outbox, pull changes) and the sync badge
- `src/data/account/`: sign-in, households, invitations and roles over Supabase Auth
- `supabase/`: migrations, RLS tests and the local seed
- `src/data/repositories/`: repository interfaces, the Dexie implementation and the in-memory one for the remaining sample data
- `src/data/sample.ts`: sample data, read only by the repositories and tests
- `e2e/`: Playwright tests of every route at mobile widths, offline use and backups
- `scripts/generate-icons.mjs`: draws the PWA icons in `public/` (`npm run icons`)
- `src/App.tsx`: routes

| Tab        | Routes |
|------------|--------|
| (none)     | `/` login, `/registro`, `/unirse`, `/recuperar`, `/nueva-contrasena`, `/bienvenida` |
| Mapa       | `/fincas`, `/fincas/nueva`, `/fincas/:farmId`, `…/editar`, `…/parcelas/nueva`, `…/parcelas/:parcelId`, `…/mapa`, `…/olivos`, `…/olivos/:treeId`, `…/labores` |
| Campaña    | `/campana`, `/campana/labor`, `/campana/dictar`, `/campana/vale`, `/campana/partes`, `/campana/insumos` |
| Dashboards | `/dashboards`, `/dashboards/rentabilidad`, `/dashboards/reparto` |
| Ajustes    | `/ajustes`, `/ajustes/documentos`, `/ajustes/miembros` |
