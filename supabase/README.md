# Supabase

El servidor de Savia desde la v0.4: cuentas, familias (`households`), las tablas que se
sincronizan con el móvil y las fotos en Storage. Arquitectura y decisiones en
[docs/arquitectura.html](../docs/arquitectura.html) y [ROADMAP.md](../ROADMAP.md).

| Ruta | Contenido |
|---|---|
| `config.jsonc` | Configuración del entorno local |
| `migrations/` | El esquema, en orden. Nunca se edita una migración publicada: se añade otra |
| `tests/` | Tests de pgTAP de las políticas RLS y de las funciones (`npm run db:test`) |
| `seed.sql` | Datos inventados para desarrollo local; nunca datos reales |

```bash
npx supabase start      # arranca Supabase en Docker (la primera vez descarga las imágenes)
npx supabase status     # URL y clave anon para .env.local
npx supabase db reset   # vuelve a aplicar migraciones y seed
npm run db:test         # tests de RLS
npm run db:types        # regenera src/data/sync/database.types.ts tras cambiar el esquema
npm run e2e:sync        # dos móviles sincronizando contra el Supabase local
npx supabase stop
```

Usuarios del seed (solo en local): `ana@example.test` (admin) y `luis@example.test`
(miembro), con la contraseña `savia-ejemplo`.
