# AGENTS.md

Guía para los agentes de código (Claude Code y otros) que trabajan en Savia. Léela antes
del primer cambio. Si algo de aquí deja de ser cierto, corrígelo en ese mismo cambio.

## Qué es Savia

App web para el móvil con la que una familia gestiona sus fincas de olivar: fincas,
parcelas y olivos sobre el mapa, labores de la campaña, partes de trabajo, insumos, vales de
báscula, dashboards de rentabilidad, reparto familiar y documentos. La interfaz está en
español de España.

## Estado actual: v0.2, cimientos

- 18 pantallas construidas a partir del canvas de diseño «Savia — Mockups PoC».
- Todos los datos son de ejemplo (`src/data/sample.ts`) y llegan a las pantallas a través de
  repositorios en memoria. No hay backend, persistencia ni autenticación.
- Hay typecheck, ESLint, Prettier, tests unitarios (Vitest), tests de extremo a extremo
  (Playwright) y CI en GitHub Actions.
- Los formularios no guardan (`onSubmit` solo hace `preventDefault`), el login navega a
  `/fincas` sin comprobar nada y los mapas son SVG ilustrativos.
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
npm run e2e       # Playwright a 390×844 y 360×740 sobre el build, en el puerto 4173
```

Node 22. La primera vez, `npx playwright install chromium`. La CI
(`.github/workflows/ci.yml`) ejecuta typecheck, lint, format:check, test, build y e2e.

## Mapa del código

| Ruta | Contenido |
|---|---|
| `src/main.tsx` | Monta React con `BrowserRouter` y los repositorios, e importa fuentes y `app.css` |
| `src/App.tsx` | Todas las rutas. El login va fuera del layout; el resto, dentro de `AppLayout` |
| `src/components/` | UI compartida: `AppHeader`, `AppLayout`, `TabBar`, `PageTitle`, `NavRow`, `Card`, `ChipGroup`, `Badge`, `Button`/`ButtonLink`, `Field`/`TextInput`/`Select`, `ParcelSelect`, `ProgressBar`, `Stat`, `FarmsMap`, `ParcelTreeMap`, `LogoMark` |
| `src/screens/` | Una pantalla por archivo, con nombre en inglés |
| `src/domain/` | Tipos del dominio (`types.ts`), etiquetas en español (`labels.ts`) y reglas puras: rentabilidad, reparto, avisos de documentos, insumos, ámbito de las labores. Con tests |
| `src/lib/` | `format.ts` (formato es-ES de números, dinero, superficies y fechas; `formatDetails` une datos con « · »), `dates.ts`, `cx.ts` (clases CSS), `sum.ts` (`sumBy`), `options.ts` (`withAll` para filtros con «Todas»), `series.ts`. Con tests |
| `src/data/repositories/` | Interfaces de los repositorios (`types.ts`), implementación en memoria y contexto de React |
| `src/data/useQuery.ts` | Hook con el que las pantallas cargan datos de los repositorios |
| `src/data/queries.ts` | Cargas que comparten varias pantallas (`currentHarvest`), para pasarlas a `useQuery` |
| `src/data/sample.ts` | Datos de ejemplo, con ids UUID fijos. Solo lo leen los repositorios y los tests |
| `src/hooks/` | Hooks compartidos (`useOnline`) |
| `src/test/` | Configuración de Vitest y `renderScreen` para tests de pantallas |
| `e2e/` | Tests de Playwright: las 18 rutas y un recorrido |
| `src/styles/tokens.css` | Colores, tipografías, radios y medidas del diseño |
| `src/styles/app.css` | Clases de layout y de componentes |

| Pantalla | Archivo | Ruta |
|---|---|---|
| Login | `Login.tsx` | `/` |
| Mis fincas | `MyFarms.tsx` | `/fincas` |
| Finca | `Farm.tsx` | `/fincas/:farmId` |
| Mapa y capas | `MapLayers.tsx` | `/fincas/:farmId/mapa` |
| Olivos | `Trees.tsx` | `/fincas/:farmId/olivos` |
| Olivo | `Tree.tsx` | `/fincas/:farmId/olivos/:treeId` |
| Labores de la finca | `FarmWorks.tsx` | `/fincas/:farmId/labores` |
| Campaña | `Campaign.tsx` | `/campana` |
| Nueva labor | `RegisterWork.tsx` | `/campana/labor` |
| Dictar labor | `DictateWork.tsx` | `/campana/dictar` |
| Vale de báscula | `ScaleTicket.tsx` | `/campana/vale` |
| Partes de trabajo | `WorkReports.tsx` | `/campana/partes` |
| Insumos | `Supplies.tsx` | `/campana/insumos` |
| Dashboards | `Dashboards.tsx` | `/dashboards` |
| Rentabilidad | `Profitability.tsx` | `/dashboards/rentabilidad` |
| Reparto familiar | `FamilyShare.tsx` | `/dashboards/reparto` |
| Ajustes | `Settings.tsx` | `/ajustes` |
| Documentos | `Documents.tsx` | `/ajustes/documentos` |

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

- Las pantallas cargan datos con `useQuery((r) => r.farms.list(), [])`: devuelve `undefined`
  mientras carga (la pantalla pinta `null`) y un id que no existe redirige con `<Navigate>`.
  ESLint prohíbe importar `src/data/sample.ts` desde pantallas y componentes.
- Los datos son números y fechas ISO; el texto se forma al pintar con `src/lib/format.ts` y
  `src/domain/labels.ts`. Nunca guardes cadenas ya formateadas (`'4,2 ha'`, `'180 €'`).
- Los cálculos (márgenes, repartos, avisos) van en `src/domain` como funciones puras, con
  tests, no dentro de las pantallas.
- Lo que es de ejemplo lleva «datos de ejemplo» en la interfaz, como en el diseño. No quites
  esa marca hasta que el dato sea real.

Hacia la 1.0 (detalle en `ROADMAP.md`, apartado Principios):

- Las pantallas leen y escriben solo a través de repositorios (`src/data/repositories`),
  nunca Dexie ni Supabase directamente.
- Toda escritura va a IndexedDB y a la outbox en la misma transacción. La app nunca espera a
  la red para guardar.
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
