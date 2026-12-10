# Roadmap de Savia hasta la 1.0

**Objetivo:** que la 1.0 esté lista el **viernes 1 de octubre de 2027**, primer día de la
campaña oleícola 2027/28. Para entonces toda la familia registrará el trabajo del olivar en
Savia, también sin cobertura, y las cuentas y el reparto saldrán de la app.

El orden de las versiones sigue el calendario del olivar. Cada versión deja algo que se puede
usar en el campo en la temporada siguiente: registrar la poda en febrero, sincronizar entre
móviles en primavera, cerrar las cuentas en verano y llegar a la cosecha con todo probado.

> Las fechas son objetivos para un desarrollador a tiempo parcial con Claude Code. Si una
> versión se retrasa, se recorta alcance de la siguiente antes que mover la 1.0. La
> arquitectura está dibujada en [docs/arquitectura.html](docs/arquitectura.html).

## Calendario

| Versión | Nombre | Fecha objetivo | En el campo |
|---|---|---|---|
| v0.1 | Prototipo navegable | ✅ 10 dic 2026 | Recolección 2026/27 |
| v0.2 | Cimientos | ✅ 10 dic 2026 | Recolección |
| v0.3 | Datos en el móvil, sin conexión | ✅ 10 dic 2026 | Fin de la recolección, empieza la poda |
| v0.4 | Cuentas, familia y sincronización | 19 mar 2027 | Poda y abonado |
| v0.5 | Mapa, parcelas y olivos | 30 abr 2027 | Tratamientos de primavera |
| v0.6 | Campaña completa | 25 jun 2027 | Riego |
| v0.7 | Cosecha y economía | 20 ago 2027 | Riego |
| v0.8 | Documentos y avisos | 10 sep 2027 | Tratamiento de otoño |
| v0.9 | Beta familiar | 24 sep 2027 | Preparación de la cosecha |
| **v1.0** | **Campaña 2027/28** | **1 oct 2027** | Empieza la campaña |

## Principios

1. **El móvil guarda primero.** Toda escritura va a la base de datos local (IndexedDB) y
   después se sincroniza. La app nunca espera a la red para guardar.
2. **Una sola puerta a los datos.** Las pantallas no leen `sample.ts`, Dexie ni Supabase
   directamente: usan repositorios.
3. **Números de verdad.** Dinero en céntimos, pesos en kg y superficies en m², todo
   enteros. El formato español (`4,2 ha`, `18.400 kg`, `180 €`) se aplica solo al pintar.
4. **Las cuentas se calculan, no se guardan.** Rentabilidad, reparto e historial de cada
   olivo son funciones puras en `src/domain`, con tests.
5. **Nada se guarda sin que una persona lo confirme** cuando viene de la voz o de una foto.
6. **Fiel al diseño.** El canvas «Savia — Mockups PoC» es la referencia visual; un cambio de
   diseño se hace primero allí.

---

## v0.1 · Prototipo navegable ✅

Hecho el 10 dic 2026. React 19 + Vite + TypeScript, las 18 pantallas del canvas, navegación
por pestañas y todos los datos de ejemplo en `src/data/sample.ts`. Los formularios no
guardan nada y los mapas son dibujos SVG.

## v0.2 · Cimientos ✅

Hecho el 10 dic 2026, casi un mes antes del objetivo (8 ene 2027), con la CI en verde.

Preparar el código para crecer sin romper lo que ya hay.

- [x] ESLint (typescript-eslint, react-hooks) y Prettier, con scripts `lint` y `format`
- [x] Vitest + Testing Library; script `test`
- [x] Playwright con viewport de móvil (390×844): recorrido por las 18 rutas
- [x] GitHub Actions: typecheck, lint, test y build en cada push y PR
- [x] `src/domain`: tipos con números (`areaM2`, `costCents`, `netKg`), fechas ISO e ids UUID
- [x] `src/lib/format.ts`: formateadores es-ES de superficie, peso, dinero, porcentaje y fecha, con tests
- [x] Repositorios con interfaz (`FarmsRepo`, `WorksRepo`…) y una implementación en memoria que sirve los datos de ejemplo
- [x] Ninguna pantalla importa `src/data/sample.ts`
- [x] Deudas: `useOnline` a `src/hooks`; estilos en línea repetidos a clases de `app.css`; el color suelto `#6B4510` de `FarmsMap` a `tokens.css`
- [x] Fuentes Fraunces e Inter servidas desde el propio proyecto (necesario para funcionar sin red)

**Criterio de salida:** CI en verde, la app se ve idéntica al prototipo y no queda ninguna
cadena preformateada en los datos.

## v0.3 · Datos en el móvil, sin conexión ✅

Hecho el 10 dic 2026. El criterio de salida se comprueba con Playwright en Chromium (modo sin
conexión, cerrar y volver a abrir); la prueba en móviles reales se hace en la v0.9.

Que Alberto pueda registrar la poda real en su móvil, aunque todavía sin compartir con nadie.

- [x] PWA con `vite-plugin-pwa`: manifiesto, iconos, service worker, instalable en Android e iOS
- [x] Dexie (IndexedDB) como fuente de verdad local; las pantallas leen con `useLiveQuery`
- [x] Tabla `outbox` escrita en la misma transacción que cada cambio (preparada para v0.4)
- [x] `navigator.storage.persist()` al instalar, para que el navegador no borre los datos
- [x] Alta y edición de fincas y parcelas reales (sin geometría todavía)
- [x] «Registrar labor» guarda de verdad: validación con zod, fotos como Blob en local
- [x] «Labores de la finca» y «Últimas labores» leen de la base local
- [x] Exportar e importar una copia en JSON desde Ajustes (red de seguridad hasta v0.4)

**Criterio de salida:** con el móvil en modo avión se registra una labor, se cierra la app,
se vuelve a abrir y la labor sigue ahí.

> Mientras tanto: fotografiad o guardad los vales de báscula de esta campaña. Se cargarán en
> v0.7 y servirán para probar la lectura automática.

## v0.4 · Cuentas, familia y sincronización (→ 19 mar 2027)

Varios móviles, una sola explotación.

Hecho en local el 10 dic 2026: todo funciona contra el Supabase local (Docker) y la CI lo
comprueba. Falta crear el proyecto en la nube y publicar la app con sus variables.

- [ ] Proyecto Supabase en región UE y la app publicada con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`
- [x] Supabase local (`npx supabase start`); migraciones SQL en `supabase/migrations` y `seed.sql` con datos inventados
- [x] Tipos generados de la base de datos (`npm run db:types`); la CI comprueba que están al día
- [x] Columnas comunes en todas las tablas: `id`, `household_id`, `created_at`, `updated_at`, `deleted_at`, y `synced_at`, que pone el servidor
- [x] RLS: cada persona solo ve las filas de su explotación; tests de las políticas con pgTAP (`npm run db:test`)
- [x] Login real, «¿Has olvidado la contraseña?», crear cuenta y «Entrar con código de invitación» (código de un uso que caduca en 7 días)
- [x] Roles: administrador (invita, cambia roles y quita miembros, en Ajustes › Miembros) y miembro
- [x] Sincronizador: envía la outbox en orden (upsert idempotente por id) y recibe los cambios por `synced_at`, la hora del servidor
- [x] Conflictos: gana la última escritura por fila (`updated_at`); los borrados son lógicos
- [x] Fotos: subida a Storage en segundo plano cuando hay red, y descarga en los demás móviles
- [x] Insignia real en «Mis fincas»: «Sincronizado», «3 cambios pendientes», «Sin conexión» (y «Solo en este móvil» sin servidor)
- [x] Al entrar por primera vez, los datos locales de v0.3 suben a la cuenta sin duplicarse; los de ejemplo se quedan en el móvil
- [x] Sin las variables de Supabase, la app sigue en modo local, como en la v0.3

**Criterio de salida:** dos móviles de la familia registran labores sin conexión a la vez y,
al recuperar la red, los dos ven todo sin pérdidas ni duplicados. Se comprueba con
Playwright contra el Supabase local (`npm run e2e:sync`), con fotos incluidas.

## v0.5 · Mapa, parcelas y olivos (→ 30 abr 2027)

El mapa deja de ser un dibujo.

- [ ] MapLibre GL con ortofoto PNOA y mapa topográfico del IGN como mapas base
- [ ] Capas SIGPAC (recintos) y Catastro (parcelas) desde sus servicios WMS públicos
- [ ] Geometría de cada parcela en PostGIS: a partir de la referencia SIGPAC o dibujándola
- [ ] Superficie calculada a partir de la geometría
- [ ] Olivos: alta masiva por filas («fila 3, olivos 1 a 40»), estado, foto y datos del árbol
- [ ] Capa «Mis olivos · estado» con los colores del diseño (productivo, joven, enfermo)
- [ ] Historial del olivo calculado: eventos propios más las labores cuyo alcance lo contiene («Heredado de la fila 3»)
- [ ] Añadir evento a un olivo (incidencia con fotos)
- [ ] Teselas en caché para el área de las fincas, para ver el mapa sin cobertura
- [ ] Atribución de las fuentes cartográficas en el mapa

**Criterio de salida:** las tres parcelas aparecen con su forma real y desde el olivo se ve
su historial completo, también en modo avión.

## v0.6 · Campaña completa (→ 25 jun 2027)

Todo el trabajo del año entra en Savia.

- [ ] Alcance de una labor: finca, parcela, rango de filas u olivos concretos
- [ ] Tratamientos con los datos del cuaderno de campo: producto, nº de registro, dosis, aplicador y plazo de seguridad (confirmar los requisitos vigentes)
- [ ] Insumos: entradas de stock, mínimos, caducidad y alertas; el consumo se descuenta al registrar la labor
- [ ] Partes de trabajo: jornaleros, horas e importe por labor; resumen semanal
- [ ] Dictar labor: Web Speech API en es-ES y un intérprete local (tipo, finca, parcela, filas, fecha como «ayer» o «el lunes»)
- [ ] Lo que el intérprete no entiende queda vacío y resaltado para completarlo a mano
- [ ] Juego de 30 frases reales dictadas por la familia como test del intérprete

**Criterio de salida:** las labores de primavera están registradas en Savia, el stock
coincide con el recuento físico y el intérprete acierta al menos 24 de las 30 frases.

## v0.7 · Cosecha y economía (→ 20 ago 2027)

Las cuentas salen solas.

- [ ] Vale de báscula: foto → Edge Function `read-scale-ticket` → Claude (visión con salida estructurada) → formulario «Revisa antes de guardar»
- [ ] Sin red, el vale queda «pendiente de leer» y se puede rellenar a mano
- [ ] Entregas: kg netos, almazara, rendimiento graso y parcela
- [ ] Ingresos: liquidaciones de la almazara y otros cobros, por campaña
- [ ] Dashboards con datos reales: aceituna, aceite, producción por parcela, gastos, ingresos y margen; filtro por finca y campaña
- [ ] Rentabilidad: €/ha y coste €/kg por parcela, ordenadas por margen
- [ ] Reparto familiar: porcentajes por miembro y finca, por campaña; liquidación en PDF
- [ ] «Exportar informe» en PDF y CSV
- [ ] Cargar los vales de la campaña 2026/27 guardados desde febrero

**Criterio de salida:** los números de la campaña 2026/27 cuadran con las cuentas de la
familia (diferencia menor de 1 €) y la liquidación en PDF se acepta tal cual.

## v0.8 · Documentos y avisos (→ 10 sep 2027)

- [ ] Documentos: foto o PDF, tipo, ámbito (todas las fincas, finca o parcela) y vencimiento
- [ ] Avisos 60 días antes del vencimiento y cuando un insumo baja del mínimo
- [ ] Notificaciones Web Push (en iOS, solo con la app instalada en la pantalla de inicio)
- [ ] Ajustes: perfil, miembros e invitaciones, porcentajes del reparto
- [ ] Exportar todos los datos de la explotación (JSON y CSV)

**Criterio de salida:** los avisos llegan a un Android y a un iPhone de la familia.

## v0.9 · Beta familiar (→ 24 sep 2027)

Congelación de funciones: solo errores, rendimiento y seguridad.

- [ ] Toda la familia usa la app a diario con su propia cuenta
- [ ] Prueba en móviles reales, Android e iOS: instalación, modo avión y que el navegador no borre los datos. Hasta aquí, las versiones se validan con Playwright
- [ ] Pruebas de sincronización con cortes de red (modo avión intermitente, dos móviles editando)
- [ ] Revisión de accesibilidad (WCAG 2.2 AA): contraste, tamaño de los objetivos táctiles y lector de pantalla
- [ ] Rendimiento: carga en menos de 2,5 s en 4G en un móvil de gama media
- [ ] Registro de errores en producción
- [ ] Copias de seguridad diarias y una restauración probada
- [ ] RGPD: aviso de privacidad, datos en la UE y borrado de cuenta

**Criterio de salida:** dos semanas de uso diario sin pérdida de datos ni errores que
bloqueen.

## v1.0 · Campaña 2027/28 (1 oct 2027)

La 1.0 sale cuando se cumple todo esto:

- [ ] Toda la familia entra con su cuenta y trabaja en la misma explotación
- [ ] Labores, jornales, insumos, vales y documentos se registran también sin cobertura
- [ ] Ninguna pérdida de datos en la beta
- [ ] Dashboards, rentabilidad y reparto cuadran con las cuentas de la familia
- [ ] Funciona en los móviles reales de la familia, Android e iOS
- [ ] Copias de seguridad diarias con restauración probada
- [ ] `README.md`, `AGENTS.md` y `docs/arquitectura.html` al día

---

## Fuera de la 1.0

- Capa NDVI de Sentinel-2 (marcada como «fase 2» en el diseño)
- Interpretación de la voz con Claude cuando el intérprete local no baste
- Exportación al Cuaderno Digital de Explotación (SIEX)
- Meteorología (AEMET) y alertas por fenología o plagas
- Apps nativas en las tiendas (solo si la PWA se queda corta en iOS)
- Varias explotaciones o familias en la misma instalación

## Riesgos

| Riesgo | Mitigación |
|---|---|
| iOS borra los datos locales de una web | Instalar en la pantalla de inicio, `storage.persist()`, sincronizar a menudo; plan B: Capacitor |
| El reconocimiento de voz no existe o falla en algún móvil | Siempre se puede teclear; medir con las 30 frases de prueba |
| Conflictos al editar lo mismo desde dos móviles | Casi todo es de solo alta (labores, vales, jornales); revisar en la beta; plan B: PowerSync |
| Servicios WMS lentos o caídos en el campo | Caché de teselas de las fincas; el resto de la app no depende del mapa |
| Coste de la API de Claude por vale | Un vale por entrega, pocas al año; el modelo es configurable en la Edge Function |
| Retrasos acumulados | Recortar alcance de la versión siguiente; la fecha de la 1.0 no se mueve |

## Preguntas abiertas para la familia

1. ¿Quiénes usarán la app y quién administra (miembros, porcentajes, documentos)?
2. ¿Los jornaleros registran sus horas o lo hace siempre alguien de la familia?
3. ¿Qué móviles hay en la familia (Android, iPhone y versiones)?
4. ¿Los porcentajes del reparto cambian de una campaña a otra?
5. ¿A qué almazaras se entrega y cómo son sus vales y liquidaciones?
6. ¿Presupuesto mensual aceptable para Supabase y la API de Claude?
