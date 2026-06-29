# DealGuru

India's deal aggregation platform where users browse, submit, and vote on deals, coupon codes, and cashback offers from top Indian e-commerce stores.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/dealguru run dev` — run the frontend (port 25063)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `SESSION_SECRET` (Postgres connection + session signing key)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Wouter routing, TanStack Query, shadcn/ui, Tailwind CSS
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Auth: express-session + connect-pg-simple + bcryptjs
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract source of truth
- `lib/db/src/schema/` — DB tables: deals.ts, stores.ts, categories.ts, comments.ts, users.ts, session.ts, cashback.ts, alerts.ts
- `artifacts/api-server/src/routes/` — deals, stores, categories, comments, stats, auth, admin, cashback, alerts
- `artifacts/api-server/src/lib/auth.ts` — requireAuth / requireAdmin middleware
- `artifacts/api-server/src/lib/session.d.ts` — SessionData type augmentation (userId, role, username)
- `artifacts/dealguru/src/` — React frontend
- `artifacts/dealguru/src/lib/auth-context.tsx` — AuthProvider + useAuth() hook
- `artifacts/dealguru/src/pages/auth.tsx` — Login / Register page
- `artifacts/dealguru/src/pages/admin.tsx` — Admin panel (deals queue, users, cashback)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod schemas

## Architecture decisions

- OpenAPI-first: spec gates codegen which gates the frontend — change the spec, run codegen, then update backend + frontend.
- Hotness score computed as `upvotes / (age_in_hours + 2)^1.5` — same algorithm as Lobsters/HN.
- Deals are enriched at query time with store/category info (denormalized in response, not DB).
- All deal counts (commentsCount, dealsCount) are maintained as integer columns updated on write.
- Auth uses server-side sessions stored in the `session` PostgreSQL table (connect-pg-simple). Cookie is HttpOnly, SameSite=lax, 30-day maxAge.
- Deal status flow: submitted by user → `status='pending'`; admin approves → `status='approved'` (visible in public feed); admin rejects → `status='rejected'`. Deals submitted by admins are immediately approved.
- `session.d.ts` is a type-only declaration augmenting `express-session` SessionData — do NOT import it as a module; TypeScript picks it up automatically.

## Product

- Home feed sorted by Hottest / Newest / Top with real-time vote counts
- Deal detail page with coupon code reveal + copy, price breakdown, comments
- Store pages and category pages with filtered deal feeds
- Submit deal form with store/category selectors
- Search across deal titles and descriptions
- Sidebar stats: total deals, active stores, trending now
- Cashback tracker — log orders, track pending/confirmed/paid cashback
- Price alerts — set target prices on products, manage active alerts
- Auth — register/login/logout with role-based access (admin vs user)
- Admin panel — deal approval queue, user management, cashback management

## Default Accounts

| Email | Password | Role |
|---|---|---|
| admin@dealguru.in | admin123 | admin |
| test@dealguru.in | test123 | user |

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any schema change in `lib/db/src/schema/`, run `pnpm --filter @workspace/db run push` then `pnpm run typecheck:libs` before typechecking artifacts.
- After any OpenAPI spec change, run `pnpm --filter @workspace/api-spec run codegen` before building.
- The `deals.hotness` column is a numeric string in Postgres — always `parseFloat()` it in route handlers.
- `session.d.ts` augments `express-session` — never import it as a runtime module; remove any `import "./lib/session.js"` lines (esbuild will fail trying to bundle it).
- The `session` table must exist before the API server starts — it's now in the Drizzle schema (`lib/db/src/schema/session.ts`) so `db push` will create it in new environments.
- Avoid calling `setLocation()` during render — always put navigation side effects inside `useEffect`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
