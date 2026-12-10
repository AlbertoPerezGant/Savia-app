# Savia

Mobile-first web app for managing the family's olive farms. It is built from the
"Savia — Mockups PoC" design canvas: 18 screens, in Spanish, all using sample data.

## Run

```bash
npm install
npm run dev
```

`npm run build` type-checks and builds into `dist/`.

`npm install` also enables the git hook in `.githooks/`, which stops a commit that carries
files `.gitignore` should cover.

## Structure

- `src/styles/tokens.css`: colours, type, radii and spacing from the design
- `src/styles/app.css`: component and layout classes
- `src/components/`: shared UI (header, tab bar, page title, nav row, card, chips, badge, fields, buttons, progress bar, maps, logo)
- `src/screens/`: one file per screen
- `src/data/sample.ts`: all sample data shown in the UI
- `src/App.tsx`: routes

| Tab        | Routes |
|------------|--------|
| (none)     | `/` login |
| Mapa       | `/fincas`, `/fincas/:farmId`, `…/mapa`, `…/olivos`, `…/olivos/:treeId`, `…/labores` |
| Campaña    | `/campana`, `/campana/labor`, `/campana/dictar`, `/campana/vale`, `/campana/partes`, `/campana/insumos` |
| Dashboards | `/dashboards`, `/dashboards/rentabilidad`, `/dashboards/reparto` |
| Ajustes    | `/ajustes`, `/ajustes/documentos` |
