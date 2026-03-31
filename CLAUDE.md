# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Dev Commands

This is a **Bun workspace monorepo** (Bun 1.3.10). All commands run from the project root.

| Task | Command |
|---|---|
| Install deps | `bun install` |
| Dev (all apps) | `bun run dev` |
| Dev (web only) | `bun run dev:web` |
| Dev (api only) | `bun run dev:api` |
| Build all | `bun run build` |
| Test all | `bun run test` |
| Lint all | `bun run lint` |
| Storybook | `bun run storybook` |
| Start local infra | `make up` |
| Recreate local infra | `make rebuild` |
| View infra logs | `make logs` |
| Docker down | `make down` |
| DB generate (Prisma) | `bun run db:generate` |
| DB migrate | `bun run db:migrate` |
| DB push | `bun run db:push` |
| Reset local DB contents | `make nuke` |

Run a single test file: `bun run --filter @winning/api test -- src/services/health.test.ts`

The Makefile provides aliases for most of these (`make dev`, `make build`, `make test`, `make lint`, etc.).
Local development uses Docker for infrastructure only and runs the web/API dev servers directly on your machine via Bun.

## Architecture

```
apps/
  api/        @winning/api   — Express 5 + Prisma + Redis + MinIO backend (port 3001)
  web/        @winning/web   — Vite + React 19 + Tailwind v4 + React Router v7 (port 5173)
packages/
  types/      @winning/types — Shared Zod v4 schemas and inferred TypeScript types
scripts/                     — Custom shell-based lint scripts
```

### Backend (`apps/api`)

Layered architecture: **route → controller → service → repository**

- `src/routes/` — Express routers mapping URLs to controllers
- `src/controllers/` — Thin HTTP adapter layer
- `src/services/` — Business/application logic
- `src/repositories/` — Data access (Prisma, Redis)
- `src/lib/env.ts` — Single point of env access (Zod-validated). `process.env` is banned elsewhere.
- `src/lib/http.ts` — `AppError`, `successResponse()`, `errorResponse()` helpers
- `src/lib/logger.ts` — Pino logger (all logging must use this, `console.*` is banned)
- `src/lib/prisma.ts` / `src/lib/redis.ts` — Singleton clients
- Entry: `src/server.ts` → `src/app.ts` (`createApp()`)
- Build: `bun build ./src/server.ts --outdir dist --target bun`

### Frontend (`apps/web`)

- Entry: `src/main.tsx` → `src/router.tsx` (createBrowserRouter)
- Route loaders own data fetching (not components)
- `src/lib/api-client.ts` — Typed fetch wrapper using `@winning/types` schemas. Direct `fetch()` is banned outside this file and route files.
- `src/components/ui/` — Radix UI primitives + CVA (class-variance-authority) for variants
- `src/lib/cn.ts` — `cn()` utility (clsx + tailwind-merge)
- Icons: `@phosphor-icons/react` only (lucide-react is banned)
- Build: `tsc -b && vite build`

### Shared Types (`packages/types`)

All API contract types/schemas (envelopes, health checks, etc.) live here and must be imported from `@winning/types`. Do not redefine locally.

### API Response Envelope

All API responses must use the helpers from `src/lib/http.ts`:
- Success: `successResponse(res, data)` → `{ success: true, data }`
- Error: `errorResponse(res, error)` → `{ success: false, error: { code, message, details? } }`

## Enforced Lint Rules

The pre-commit hook runs `bun run lint` which executes 13 custom shell scripts. These are the rules to follow when writing code:

1. **Semantic colors only** — No hex colors or Tailwind color-scale utilities (`bg-blue-500`) in web source. Use CSS custom property tokens.
2. **Semantic spacing only** — No numeric Tailwind spacing (`p-4`, `gap-8`) or arbitrary brackets. Use design tokens (`p-space-md`).
3. **Semantic border-radius only** — No `rounded-lg` etc. Use `rounded-control`, `rounded-panel`, `rounded-dialog`, `rounded-pill`.
4. **Semantic shadows only** — No `shadow-md` etc. Use `shadow-surface` or `shadow-overlay`.
5. **No direct fetch()** — Only allowed in `api-client.ts` and route files.
6. **API envelope enforcement** — Must use `successResponse()`/`errorResponse()`, not ad-hoc JSON.
7. **Shared imports** — Contract types must come from `@winning/types`.
8. **Env access** — `process.env` only in `apps/api/src/lib/env.ts`.
9. **No explicit `any`** — Banned in all `.ts`/`.tsx` files.
10. **No `console.*`** — Use Pino logger on the backend.
11. **No lucide-react** — Use `@phosphor-icons/react`.
12. **Storybook stories required** — Every component in `apps/web/src/components/` needs a `.stories.tsx`.
13. **No unused imports** — Enforced via `tsc --noEmit` with `noUnusedLocals`/`noUnusedParameters`.

## Design Tokens

Defined as CSS custom properties in `apps/web/src/index.css`:
- **Colors:** `--color-page`, `--color-foreground`, `--color-surface`, `--color-accent`, `--color-danger`, etc.
- **Spacing:** `--spacing-space-2xs` through `--spacing-space-2xl`, plus semantic tokens (`space-page-x`, `space-card`, `space-control-x`, etc.)
- **Radius:** `--radius-control`, `--radius-panel`, `--radius-dialog`, `--radius-pill`
- **Shadows:** `--shadow-surface`, `--shadow-overlay`

## Testing

- **Runner:** Vitest everywhere
- **API:** Node environment, pattern `src/**/*.test.ts`
- **Web:** jsdom environment, `@testing-library/react` + `@testing-library/jest-dom`, pattern `src/**/*.test.tsx`
- **Types:** Pattern `src/**/*.test.ts`

## Infrastructure (Docker Compose)

Docker Compose is for local infrastructure only:
- PostgreSQL 16 on port `5432`
- Redis 7 on port `6379`
- MinIO on ports `9000` and `9001`

Run `make up` to start infra, then `bun run dev` from the repo root to run the frontend and API locally. Default credentials: user `winning`, password `winning` (MinIO: `winningsecret`).

On Render, browser-facing auth/OAuth callbacks should use the `legendary-web.onrender.com/api/...` URL because the web service rewrites `/api/*` to the API and preserves same-site cookie behavior; only server-to-server webhooks should point directly at `legendary-api.onrender.com`.
