# AGENTS.md

Guía para los agentes de código (Claude Code y otros) que trabajan en Savia. Léela antes
del primer cambio. Si algo de aquí deja de ser cierto, corrígelo en ese mismo cambio.

## Qué es Savia

App web para el móvil con la que una familia gestiona sus fincas de olivar: fincas,
parcelas y olivos sobre el mapa, labores de la campaña, partes de trabajo, insumos, vales de
báscula, dashboards de rentabilidad, reparto familiar y documentos. La interfaz está en
español de España.

## Estado actual: v0.4 en local, cuentas, familia y sincronización

- PWA instalable que funciona sin red: el service worker (`vite-plugin-pwa`) guarda la app
  y las fuentes en la primera visita.
- Fincas, parcelas, labores y sus fotos viven en IndexedDB (Dexie, `src/data/db.ts`). La
  base arranca con los datos de ejemplo, que se borran desde Ajustes. Cada cambio entra en
  la tabla `outbox`, que el sincronizador (`src/data/sync`) envía a Supabase.
- Con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (ver `.env.example`) hay cuentas reales
  con Supabase Auth, familias (`households`) con roles admin y miembro, códigos de invitación
  y sincronización entre móviles. Sin ellas, la app funciona en **modo local**, como en la
  v0.3: el login entra sin comprobar nada y el badge dice «Solo en este móvil».
- El servidor es, por ahora, el Supabase local en Docker (`supabase/`). El proyecto en la
  nube está pendiente.
- Se pueden dar de alta y editar fincas y parcelas, y «Nueva labor» guarda de verdad. Ajustes
  exporta e importa una copia en JSON.
- Olivos, partes, insumos, cosecha, reparto y documentos siguen siendo datos de ejemplo en
  memoria hasta su versión del roadmap.
- Los mapas son SVG ilustrativos.
- Las 4 pantallas de fincas y parcelas y las 6 de cuenta (registro, unirse, recuperar,
  nueva contraseña, bienvenida y miembros) no están en el canvas: se hicieron con las piezas
  existentes y quedan pendientes de pasar al diseño.
- Hay typecheck, ESLint, Prettier, tests unitarios (Vitest), tests de extremo a extremo
  (Playwright) y CI en GitHub Actions.
- El plan hasta la 1.0 está en [ROADMAP.md](ROADMAP.md) y la arquitectura objetivo en
  [docs/arquitectura.html](docs/arquitectura.html). Antes de una tarea grande, mira en qué
  versión del roadmap encaja y sigue sus decisiones.

## Comandos

```bash
npm install
npm run dev       # servidor de desarrollo de Vite
npm run build     # tsc -b (modo estricto) + vite build
npm run preview   # sirve dist/
npm run typecheck # tsc -b
npm run lint      # ESLint
npm run format    # Prettier (format:check solo comprueba)
npm test          # Vitest, una pasada (test:watch para el modo vigilancia)
npm run e2e       # Playwright a 390×844 y 360×740 sobre el build, en modo local, en el puerto 4173
npm run icons     # vuelve a dibujar los iconos de la PWA en public/ desde el logo

npx supabase start  # Supabase local en Docker (hace falta Docker); `npx supabase stop` lo para
npm run db:test     # tests de pgTAP de las políticas RLS y las funciones
npm run db:types    # regenera src/data/sync/database.types.ts tras cambiar una migración
npm run e2e:sync    # dos móviles sincronizando contra el Supabase local, en el puerto 4174
```

Node 22. La primera vez, `npx playwright install chromium`. La CI
(`.github/workflows/ci.yml`) ejecuta typecheck, lint, format:check, test, build y e2e, y en
otro trabajo arranca Supabase y pasa `db:test`, comprueba los tipos generados y `e2e:sync`.
Más detalle del servidor en [supabase/README.md](supabase/README.md).

## Mapa del código

| Ruta | Contenido |
|---|---|
| `src/main.tsx` | Monta React con `BrowserRouter`, los repositorios, la cuenta y el sincronizador (`createSession`), e importa fuentes y `app.css` |
| `src/App.tsx` | Todas las rutas. Las de cuenta van fuera del layout; el resto, dentro de `RequireAccount` y `AppLayout` |
| `src/components/` | UI compartida: `AppHeader`, `AppLayout`, `TabBar`, `PageTitle`, `NavRow` (enlace, o acción con `onClick`), `Card`, `ChipGroup`, `Badge`, `Button`/`ButtonLink`, `Field`/`TextInput`/`Select` (con `error`), `EmailField`, `PasswordField`, `InviteCodeField`, `ParcelSelect`, `PhotoPicker`, `FileButton`, `FormFooter` (con `inline`), `AuthPage`, `RequireAccount`, `ProgressBar`, `Stat`, `FarmsMap`, `ParcelTreeMap`, `LogoMark` |
| `src/screens/` | Una pantalla por archivo, con nombre en inglés |
| `src/domain/` | Tipos del dominio (`types.ts`), etiquetas en español (`labels.ts`), esquemas zod de lo que se guarda (`schemas.ts`) y reglas puras: rentabilidad, reparto, avisos de documentos, insumos, ámbito de las labores. Con tests |
| `src/lib/` | `format.ts` (formato es-ES de números, dinero, superficies y fechas; `formatDetails` une datos con « · »), `dates.ts`, `cx.ts` (clases CSS), `sum.ts` (`sumBy`), `options.ts` (`withAll` para filtros con «Todas»), `parse.ts` (lee «4,2», «96,50» y «07/12/2026»), `forms.ts`, `ids.ts` (`newId`), `storage.ts`, `download.ts`, `series.ts`, `errors.ts` (`UserError`, un error con mensaje ya en español). Con tests |
| `src/data/db.ts` | La base de datos del móvil (Dexie): tablas, índices, `outbox`, `meta` (cursores y familia) y carga de los datos de ejemplo. Solo la usan los repositorios, la cuenta y el sincronizador |
| `src/data/session.ts` | `createSession`: repositorios, cuenta y sincronizador, o modo local si faltan las variables de Supabase |
| `src/data/account/` | La cuenta: interfaz y estados (`types.ts`), implementación sobre Supabase Auth (`supabase.ts`), modo local (`local.ts`) y `useAccount` (`context.ts`) |
| `src/data/sync/` | El sincronizador: `engine.ts` (push de la outbox y pull por `synced_at`), `rows.ts` (filas del móvil ↔ del servidor), `remote.ts` y `supabaseRemote.ts`, `service.ts` (cuándo se ejecuta), `status.ts` y `context.ts` (badge) y `database.types.ts` (generado) |
| `src/data/repositories/` | Interfaces (`types.ts`), la implementación sobre Dexie (`local.ts`), la de los datos que siguen en memoria (`memory.ts`), `createRepositories` (`index.ts`) y el contexto de React |
| `src/data/backup.ts` | Formato de la copia de seguridad en JSON, validado con zod |
| `src/data/useQuery.ts` | Hook con el que las pantallas cargan datos, en vivo con `useLiveQuery` |
| `src/data/queries.ts` | Cargas que comparten varias pantallas (`currentHarvest`), para pasarlas a `useQuery` |
| `src/data/sample.ts` | Datos de ejemplo, con ids UUID fijos. Solo lo leen los repositorios y los tests |
| `src/hooks/` | Hooks compartidos: `useOnline` y `useFormSave` (validar y guardar un formulario) |
| `src/test/` | Configuración de Vitest (con `fake-indexeddb`), `testDb`, `renderScreen` para tests de pantallas, `fakeAccount` y `fakeRemote` (un servidor en memoria) |
| `e2e/` | Tests de Playwright: todas las rutas, sin conexión, instalación, fincas y copia de seguridad. `e2e/sync/`, con su propia configuración, sincroniza dos móviles contra Supabase |
| `supabase/` | Configuración local, migraciones, tests de pgTAP y `seed.sql` |
| `scripts/` | `generate-icons.mjs`, que dibuja los iconos de la PWA, y `e2e-sync.mjs`, que lanza `e2e:sync` con la URL y la clave del Supabase local |
| `src/styles/tokens.css` | Colores, tipografías, radios y medidas del diseño |
| `src/styles/app.css` | Clases de layout y de componentes |

| Pantalla | Archivo | Ruta |
|---|---|---|
| Login | `Login.tsx` | `/` |
| Crear cuenta / Entrar con código | `SignUp.tsx` | `/registro`, `/unirse` |
| Recuperar contraseña | `ForgotPassword.tsx` | `/recuperar` |
| Nueva contraseña | `NewPassword.tsx` | `/nueva-contrasena` (el enlace del correo) |
| Bienvenida | `Welcome.tsx` | `/bienvenida` (cuenta sin familia: crearla o unirse) |
| Mis fincas | `MyFarms.tsx` | `/fincas` |
| Finca | `Farm.tsx` | `/fincas/:farmId` |
| Mapa y capas | `MapLayers.tsx` | `/fincas/:farmId/mapa` |
| Olivos | `Trees.tsx` | `/fincas/:farmId/olivos` |
| Olivo | `Tree.tsx` | `/fincas/:farmId/olivos/:treeId` |
| Labores de la finca | `FarmWorks.tsx` | `/fincas/:farmId/labores` |
| Nueva finca / Editar finca | `FarmForm.tsx` | `/fincas/nueva`, `/fincas/:farmId/editar` |
| Nueva parcela / Editar parcela | `ParcelForm.tsx` | `/fincas/:farmId/parcelas/nueva`, `/fincas/:farmId/parcelas/:parcelId` |
| Campaña | `Campaign.tsx` | `/campana` |
| Nueva labor | `RegisterWork.tsx` | `/campana/labor` (`?finca=:farmId` elige la finca) |
| Dictar labor | `DictateWork.tsx` | `/campana/dictar` |
| Vale de báscula | `ScaleTicket.tsx` | `/campana/vale` |
| Partes de trabajo | `WorkReports.tsx` | `/campana/partes` |
| Insumos | `Supplies.tsx` | `/campana/insumos` |
| Dashboards | `Dashboards.tsx` | `/dashboards` |
| Rentabilidad | `Profitability.tsx` | `/dashboards/rentabilidad` |
| Reparto familiar | `FamilyShare.tsx` | `/dashboards/reparto` |
| Ajustes | `Settings.tsx` | `/ajustes` |
| Documentos | `Documents.tsx` | `/ajustes/documentos` |
| Miembros | `Members.tsx` | `/ajustes/miembros` |

## Convenciones

### Idioma y formato

- Todo lo que ve la persona usuaria va en español de España, tuteando («Revisa antes de
  guardar», «¿Has olvidado la contraseña?»), con mayúscula solo al principio («Registrar
  labor»).
- Código, identificadores, comentarios y mensajes de commit, en inglés, como hoy.
  `ROADMAP.md`, `docs/` y este archivo, en español.
- Rutas en español sin tildes ni eñes: `/campana`, `/fincas/:farmId/olivos`.
- Números y fechas: coma decimal y punto de miles (`4,2 ha`, `18.400 kg`), espacio antes de
  `€` y `%` (`180 €`, `40 %`), fechas `dd/mm/aaaa`, campañas `2026/27`.
- Tipografía del texto: comillas «», ` · ` para separar datos en una línea y `…` como un solo
  carácter.

### Componentes y pantallas

- Componentes de función con export con nombre (`export function Card`), nunca
  `export default`. Un componente por archivo, en PascalCase.
- Props tipadas con un `type XProps` justo encima del componente.
- Antes de crear un componente, busca en `src/components/`. Casi toda pantalla se compone con
  `PageTitle` (título, `eyebrow`, `back`, `aside`), `NavRow` (con `aside` para un badge en vez
  de la flecha), `Card` y `.footer-actions` para el botón principal.
- Antes de escribir un helper, busca en `src/lib/` y `src/domain/`: clases con `cx`, sumas
  con `sumBy`, datos separados por « · » con `formatDetails`, filtros con `withAll`.
- Lo que aparece dos veces se extrae: a un componente si es marcado, a `src/lib` si es un
  helper genérico, a `src/domain` si es una regla del negocio y a `src/data/queries.ts` si es
  una carga de datos.
- Para navegar dentro de la app, `Link`, `NavLink` o `ButtonLink`; nunca `<a href>`.
- Un `:farmId` o `:treeId` que no existe redirige con `<Navigate replace>` (patrón de
  `Farm.tsx` y `Tree.tsx`).
- `TabBar` marca la pestaña activa por prefijo: toda ruta nueva cuelga de `/fincas`,
  `/campana`, `/dashboards` o `/ajustes`.

### Estilos

- Solo variables de `tokens.css` (`var(--olive-600)`). Ningún color hexadecimal en TSX ni en
  `app.css`: un color nuevo se añade antes a `tokens.css`, con un comentario de uso.
- Clases en `app.css` con el estilo bloque__elemento--modificador (`nav-row__subtitle`,
  `card--warning`).
- No añadas estilos en línea. Los que hay en las pantallas son deuda que se va pasando a
  clases.
- Mobile-first: la app mide como máximo 430 px (`--app-max-width`). Comprueba a 360 y 390 px
  de ancho.
- Inter para el texto; Fraunces solo para la marca (`.wordmark`).
- Sin librerías de componentes, CSS-in-JS ni Tailwind.

### Accesibilidad (mantener lo que ya hay)

- Chips con `aria-pressed`, pestaña actual con `aria-current="page"`, grupos con
  `role="group"` y `aria-label`.
- Cada campo con su `<label htmlFor>`: usa `Field`.
- SVG con información: `role="img"` y `aria-label`. SVG decorativos: `aria-hidden`.
- Avisos con `<Card tone="warning">`, que ya añade `role="status"`.
- Objetivos táctiles de 44 px como mínimo. El foco visible lo da `:focus-visible` en
  `app.css`: no lo quites.

### Datos

Hoy:

- Las pantallas leen con `useQuery((r) => r.farms.list(), [])`: devuelve `undefined`
  mientras carga (la pantalla pinta `null`), se vuelve a ejecutar sola cuando cambian las
  tablas de Dexie que leyó, y un id que no existe redirige con `<Navigate>`. ESLint prohíbe
  importar `src/data/sample.ts` desde pantallas y componentes.
- Las pantallas escriben con `useRepositories()`. Los repositorios validan con los esquemas
  de `src/domain/schemas.ts` y escriben la fila y su entrada en `outbox` en la misma
  transacción de Dexie. Los datos de ejemplo llevan `sample: true` y nunca entran en la
  outbox.
- Un formulario lee el texto con `formText`, lo convierte con `src/lib/parse.ts` y guarda con
  `useFormSave`, que valida con el mismo esquema y muestra los errores en cada `Field`.
- La cuenta se lee con `useAccount()` (`state.status`: `local`, `signedOut`, `noHousehold`,
  `ready`) y el estado de la sincronización con `useSyncBadge()` o `usePendingChanges()`.
  `RequireAccount` decide a dónde va cada persona según su estado.
- Las filas que llegan del servidor no entran en la outbox. Los datos de ejemplo, y lo que se
  registra sobre ellos, nunca salen del móvil.
- Un error que ya tiene su mensaje para la persona usuaria es un `UserError`; `useFormSave`
  lo muestra tal cual.
- Un cambio en el esquema de Supabase es una migración nueva en `supabase/migrations`, con
  sus tests en `supabase/tests` y `npm run db:types` después. Un cambio en las tablas de
  Dexie es una versión nueva en `db.ts`
  (`this.version(2).stores(…)` con su `upgrade`); nunca se edita una versión publicada.
- Los datos son números y fechas ISO; el texto se forma al pintar con `src/lib/format.ts` y
  `src/domain/labels.ts`. Nunca guardes cadenas ya formateadas (`'4,2 ha'`, `'180 €'`).
- Los cálculos (márgenes, repartos, avisos) van en `src/domain` como funciones puras, con
  tests, no dentro de las pantallas.
- Lo que es de ejemplo lleva «datos de ejemplo» en la interfaz, como en el diseño. No quites
  esa marca hasta que el dato sea real; en las listas que mezclan datos reales y de ejemplo,
  se muestra solo si hay alguno de ejemplo a la vista.

Hacia la 1.0 (detalle en `ROADMAP.md`, apartado Principios):

- Las pantallas leen y escriben solo a través de repositorios (`src/data/repositories`),
  nunca Dexie ni Supabase directamente.
- Dinero en céntimos, pesos en kg y superficies en m², siempre enteros. Fechas ISO
  (`YYYY-MM-DD`). El formato español solo en la UI, con los helpers de `src/lib/format.ts`.
- Ids UUID generados en el cliente.
- Rentabilidad, reparto e historial heredado del olivo son funciones puras en `src/domain`,
  con tests.
- Lo que llega por voz o por foto se muestra para revisar; nunca se guarda sin confirmación.

### Seguridad y privacidad

- Ninguna clave secreta en el cliente ni en el repositorio. La de la API de Anthropic vive
  solo como secreto de la Edge Function. La única clave de Supabase que puede ir al cliente
  es la pública (`anon`): la protección la dan las políticas RLS.
- Toda tabla nueva en Supabase se crea con RLS activada, una política por `household_id` y
  un test de esa política.
- Ni en el repositorio, ni en tests, ni en seeds: datos reales de la familia (importes,
  fotos, documentos, nombres de jornaleros). Usa datos de ejemplo. Para probar con datos
  reales (fotos de vales, copias exportadas), guárdalos en `private/`, que git ignora.

### Dependencias

- Pocas y justificadas. Las previstas están en el roadmap: `vite-plugin-pwa`, `dexie`, `zod`,
  `@supabase/supabase-js`, `maplibre-gl`, `vitest` y `@playwright/test`. Si propones otra,
  explica por qué.
- Añadidas con justificación: `dexie-react-hooks` (`useLiveQuery`, del propio Dexie),
  `workbox-window` (la pide `vite-plugin-pwa` para registrar el service worker) y
  `fake-indexeddb` (IndexedDB en memoria para los tests).
- Mantén las versiones mayores actuales: React 19, React Router 7, Vite 8 y TypeScript 5.9.

## Cómo añadir una pantalla

1. Comprueba que está en el canvas de diseño. Si no está, pregunta antes de inventarla.
2. Crea `src/screens/NombreEnIngles.tsx` con `export function NombreEnIngles()`.
3. Empieza por `<PageTitle>` (con `back` si es una subpantalla) y compón con los componentes
   existentes.
4. Añade la ruta en `src/App.tsx`, dentro del bloque de su pestaña.
5. Enlázala desde donde corresponda con `NavRow` o `ButtonLink`.
6. Actualiza la tabla de rutas de `README.md` y la de este archivo.
7. Haz la revisión de duplicidades y simplificación de «Antes de dar algo por terminado».

## Antes de dar algo por terminado

- **Revisión de duplicidades y simplificación**, en toda implementación nueva y antes de las
  comprobaciones de abajo. Repasa el código que has escrito junto con lo que ya existe:
  - Marcado, lógica o cargas de datos que ya estén en otro sitio o que hayas escrito dos
    veces: reutiliza o extrae, según la regla de «Componentes y pantallas».
  - Componentes redundantes: uno nuevo que casi repite otro se convierte en una prop o una
    variante del existente (como `aside` en `NavRow`), no en un componente más.
  - Código que hace a mano lo que ya hace React Router, React o un helper del proyecto (por
    ejemplo, `NavLink` ya marca la pestaña activa).
  - Props, ramas, estados o tipos que nadie usa, y abstracciones con un solo uso que no
    aclaran nada.
  - Cuando te despidas, di qué has unificado o simplificado, o que no había nada que hacer.
  Si el cambio toca pantallas, comprueba después que se ven igual que antes.
- `npm run build` pasa sin errores.
- Has abierto las rutas afectadas con `npm run dev` en un viewport de móvil (390×844) y a
  360 px de ancho.
- Hasta la v0.9 las versiones se validan con Playwright en Chromium (también el modo sin
  conexión). La prueba en móviles reales, Android e iOS, es parte de la v0.9: no la pidas
  antes.
- No quedan `console.log`, código comentado ni imports sin usar (`noUnusedLocals` los
  detecta).
- Si cambias la arquitectura, el plan o una convención, actualiza en el mismo cambio
  `docs/arquitectura.html`, `ROADMAP.md` o este archivo. Marca en el roadmap las casillas que
  completes.
- `npm run lint`, `npm run format:check` y `npm test` pasan. Si tocas pantallas o rutas,
  también `npm run e2e`.

## Git

- No hagas commit ni push salvo que te lo pidan.
- Antes de cada commit, revisa `git status --short --ignored` y confirma que todo lo que no
  hace falta en el repositorio está en `.gitignore`: dependencias, builds, cachés, informes
  de tests, logs, secretos y `.env`, estado local de Supabase, archivos personales del editor
  o de Claude Code, basura del sistema y datos reales. Si un cambio trae un tipo de archivo
  nuevo (una herramienta, una carpeta de salida), añade su patrón a `.gitignore` en ese mismo
  commit.
- El hook `.githooks/pre-commit` lo comprueba: cancela el commit si se cuela un archivo
  ignorado o uno que nunca debería subirse, y avisa de los archivos sin seguimiento que
  `.gitignore` no cubre. Se activa con `npm install` (script `prepare`). No lo saltes con
  `--no-verify`.
- Mensajes de commit en inglés, en imperativo, con una primera línea corta («Add offline
  outbox for works»); el cuerpo explica el porqué.
- Cambios pequeños y revisables: uno por commit.

## Qué no hacer

- Cambiar el diseño (colores, espaciados, textos de la interfaz) por tu cuenta: manda el
  canvas.
- Renombrar rutas existentes.
- Añadir un gestor de estado global (Redux, Zustand…): hoy basta el estado local y en la 1.0
  los datos llegan de Dexie con `useLiveQuery`.
- Llamar a la red desde una pantalla.
- Quitar las marcas «datos de ejemplo».
