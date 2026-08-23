# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

Package manager is **pnpm** (see `pnpm-workspace.yaml`).

- `pnpm dev` — start dev server (Next.js)
- `pnpm build` — production build
- `pnpm lint` — ESLint (flat config, `eslint-config-next`)
- `pnpm test` — run vitest once
- `pnpm test:watch` — vitest watch mode
- Run a single test file: `pnpm vitest run src/shared/services/brand.service.test.ts`

Vitest is scoped by `vitest.config.ts` to only `src/shared/lib/**/*.test.ts` and `src/shared/services/**/*.test.ts` — tests elsewhere won't be picked up unless that include list is updated.

Drizzle (only relevant when `USE_DRIZZLE=true`, see below): `pnpm drizzle-kit generate` / `push` using `drizzle.config.ts` (schema at `src/shared/lib/db/schema.ts`, migrations output to `drizzle/`).

## Architecture

### Next.js 16, feature-based structure

This targets **Next.js 16**, which has breaking changes vs. older Next you may know — see `AGENTS.md` (imported above) and consult `node_modules/next/dist/docs/` for anything version-specific before assuming older App Router behavior.

Code is organized by feature, not by technical layer:

- `src/features/<feature>/` — one folder per domain (`accounts`, `subscriptions`, `budgets`, `debts`, `contacts`, `wealth`, `investments`, `billing`, `dashboard`, `auth`, `profile`, etc.), each containing its own `components/`, `actions/`, and `schema.db.ts` (Drizzle table definitions for that domain).
- `src/shared/` — cross-feature code:
  - `shared/ui/` — presentational component library, grouped by role: `controls/`, `display/`, `feedback/`, `forms/`, `layout/`.
  - `shared/services/` — the data access layer (see below).
  - `shared/lib/` — `db/` (Drizzle client + RLS helpers), `result/` (Result type), `i18n/`, `logger/`, `circuit-breaker/`.
  - `shared/hooks/` — `useAction`, `useFormAction`, `useDataFilters` for calling server actions from client components.
- `src/app/[lang]/(main)/...` — App Router pages live under a `[lang]` locale segment and a `(main)` route group for the authenticated app shell; `src/app/[lang]/auth/login` sits outside `(main)`.
- Drizzle's schema barrel (`src/shared/lib/db/schema.ts`) just re-exports every feature's `schema.db.ts` — add new tables in the owning feature folder, not centrally.

### Dual data layer: mock JSON vs. Drizzle/Postgres

`src/shared/services/dal.ts` is the single entry point every feature calls (`dal.getAccounts()`, `dal.createSubscription()`, etc.). It picks an implementation at module load based on env:

```
useDrizzle = !!DATABASE_URL && USE_DRIZZLE !== 'false'
```

- **`MockDalService`** (`mockDal.service.ts`) — reads/writes a flat-file JSON "database" at `src/shared/db/db.json` via `fs`. This is the default for local dev without a real Postgres instance.
- **`DrizzleDalService`** (`drizzleDal.service.ts`) — real Postgres via Neon serverless driver, using the schemas in each feature's `schema.db.ts`.

Both implementations satisfy the same `IDalService` interface (`shared/services/types.ts`) and both return `Result<T, AppError>` (never throw for expected failures). When adding a DAL method, implement it in **both** services and keep response shapes identical — components/actions must work unchanged regardless of which backend is active.

Money is stored in cents in Postgres (Drizzle side) and converted to/from decimal at the service boundary (`balance * 100` on write, `/ 100` on read) — the mock JSON store keeps decimals directly. Keep this conversion in mind when touching `DrizzleDalService`.

### Result type instead of exceptions

`src/shared/lib/result/index.ts` defines `Result<T, E> = Ok<T> | Err<E>` with helpers `ok()`, `err()`, and typed error constructors (`databaseError`, `notFoundError`, `validationError`, `authorizationError`, `conflictError`, `networkError`, `internalError`) — each error constructor also logs via `shared/lib/logger`. DAL methods and most service-layer functions return `Result` rather than throwing; check `.isOk`/`.isErr` rather than try/catch at call sites.

Server actions (`'use server'` files under each feature's `actions/`) are a partial exception: they validate input with `zod`, call the `dal`, and `throw new Error(...)` when the `Result` is an `Err` — client code consumes them through `useAction`/`useFormAction`, which convert thrown errors back into the same shape.

### RLS / transaction helpers (`shared/lib/db/index.ts`)

- `withRLS(userId, txHandler, { mode })` — wraps a query in a transaction that sets `app.current_user_id` via `set_config` for Postgres row-level security, and picks primary vs. read-replica based on mode. It also enforces **read-after-write consistency**: if a write happened in the last 5s (tracked via an httpOnly cookie set by `markLastWrite()`), reads are forced to the primary node even if `mode: "read"` was requested.
- `withTransaction(handler)` — plain atomic transaction against the primary, used for all writes; calls `markLastWrite()` on success.
- Both exist so DAL methods don't hand-roll pool/client selection; always route new Drizzle queries through one of these rather than importing `db`/`dbPool` directly.

### i18n

Two locales (`es` default, `en`) declared in `shared/lib/i18n/i18n-config.ts`. Dictionaries live in `shared/dictionaries/{es,en}.json`. Pages are generated per-locale via `generateStaticParams` in `src/app/[lang]/layout.tsx`; UI copy is primarily Spanish (variable/error-message names in the DAL and services are Spanish too — match that convention in new server-side code).

### Auth

NextAuth v5 (beta), configured in `src/auth.ts` / `src/auth.config.ts` with `DrizzleAdapter`, JWT sessions, and Google/GitHub/Credentials providers. Credentials auth checks bcrypt-hashed passwords against the `users` table. `authConfig.callbacks.authorized()` currently always returns `true` — route protection is not yet enforced at the middleware level.

### Performance conventions (`.agents/skills/vercel-react-best-practices/`)

Inline comments like `// ✅ [server-cache-react] ...` or `// ✅ [js-early-exit] ...` throughout the codebase reference rule IDs from `.agents/skills/vercel-react-best-practices/AGENTS.md` (a Vercel React/Next.js performance rulebook for agents — waterfalls, bundle size, RSC serialization, re-render optimization, etc.). When editing code that carries one of these tags, preserve the pattern it names; when writing new server/data-fetching code, prefer consulting that rulebook (e.g. `React.cache()` wrapping for DAL reads, `Promise.all` for independent fetches, avoiding module-level mutable request state).

### Env flags

- `DATABASE_URL` / `USE_DRIZZLE` — switch the DAL between mock JSON and Postgres (see above).
- `AUTH_SECRET` — NextAuth secret.
- `BRANDFETCH_API_KEY` — optional; `shared/services/brand.service.ts` falls back to a local mock brand database, Wikidata lookups, and Google favicon URLs when absent.
