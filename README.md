# Savia

Mobile-first web app for managing the family's olive farms. It is built from the
"Savia — Mockups PoC" design canvas: 18 screens, in Spanish, all using sample data.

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
- `src/data/repositories/`: repository interfaces and the in-memory implementation
- `src/data/sample.ts`: sample data, read only by the repositories and tests
- `e2e/`: Playwright tests of every route at mobile widths
- `src/App.tsx`: routes

| Tab        | Routes |
|------------|--------|
| (none)     | `/` login |
| Mapa       | `/fincas`, `/fincas/:farmId`, `…/mapa`, `…/olivos`, `…/olivos/:treeId`, `…/labores` |
| Campaña    | `/campana`, `/campana/labor`, `/campana/dictar`, `/campana/vale`, `/campana/partes`, `/campana/insumos` |
| Dashboards | `/dashboards`, `/dashboards/rentabilidad`, `/dashboards/reparto` |
| Ajustes    | `/ajustes`, `/ajustes/documentos` |
