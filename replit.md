# DealGuru

India's deal aggregation platform where users browse, submit, and vote on deals, coupon codes, and cashback offers from top Indian e-commerce stores.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/dealguru run dev` — run the frontend (port 25063)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Wouter routing, TanStack Query, shadcn/ui, Tailwind CSS
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract source of truth
- `lib/db/src/schema/` — DB tables: deals.ts, stores.ts, categories.ts, comments.ts
- `artifacts/api-server/src/routes/` — deals, stores, categories, comments, stats
- `artifacts/dealguru/src/` — React frontend
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod schemas

## Architecture decisions

- OpenAPI-first: spec gates codegen which gates the frontend — change the spec, run codegen, then update backend + frontend.
- Hotness score computed as `upvotes / (age_in_hours + 2)^1.5` — same algorithm as Lobsters/HN.
- Deals are enriched at query time with store/category info (denormalized in response, not DB).
- All deal counts (commentsCount, dealsCount) are maintained as integer columns updated on write.

## Product

- Home feed sorted by Hottest / Newest / Top with real-time vote counts
- Deal detail page with coupon code reveal + copy, price breakdown, comments
- Store pages and category pages with filtered deal feeds
- Submit deal form with store/category selectors
- Search across deal titles and descriptions
- Sidebar stats: total deals, active stores, trending now

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any schema change in `lib/db/src/schema/`, run `pnpm --filter @workspace/db run push` then `pnpm run typecheck:libs` before typechecking artifacts.
- After any OpenAPI spec change, run `pnpm --filter @workspace/api-spec run codegen` before building.
- The `deals.hotness` column is a numeric string in Postgres — always `parseFloat()` it in route handlers.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
