---
name: Auth session setup
description: express-session + connect-pg-simple + bcryptjs pitfalls for this esbuild-bundled API server
---

## Rules

1. `session.d.ts` augments `express-session` SessionData (userId, role, username). It is a type-only file — never import it as a runtime module. esbuild will fail trying to resolve `./lib/session.js`. TypeScript picks up the augmentation automatically via `tsconfig.json` includes.

2. connect-pg-simple option `createTableIfMissing: true` requires the `table.sql` file at **runtime** — this file is not bundled by esbuild. Do not use this option. Instead, keep the `session` table in the Drizzle schema (`lib/db/src/schema/session.ts`) and run `db push` to create it before first start.

3. The `session` table must exist before the API server starts — ensure `pnpm --filter @workspace/db run push` runs first in new environments (production deploy, fresh dev clone).

4. `schemaFilePath` is not a valid `PGStoreOptions` key in the current connect-pg-simple types — do not use it.

**Why:** esbuild bundles the server to a single `.mjs` and node_modules files are inlined; external text files like `table.sql` are not accessible at runtime in the bundle directory.

**How to apply:** Whenever adding session store config, keep it minimal: `conString`, `tableName`. Manage schema via Drizzle.
