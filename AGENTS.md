# Repository Guidelines

## Project Structure & Module Organization
This repository is a Bun workspace monorepo.

- `apps/web`: Vite + React frontend, Storybook, shared UI components in `src/components`, routes in `src/routes`, utilities in `src/lib`.
- `apps/api`: Express API, Prisma schema in `prisma/`, runtime code in `src/` organized by `routes`, `controllers`, `services`, and `lib`.
- `packages/types`: shared Zod schemas and TypeScript types used by both apps.
- `scripts`: custom lint scripts enforcing repo conventions.
- `docs`: architecture notes and supporting documentation.

## Build, Test, and Development Commands
- `bun run dev`: run `web` and `api` locally in parallel.
- `make up`: start local infrastructure services (`postgres`, `redis`, `minio`) in Docker.
- `make rebuild`: recreate the local infrastructure containers.
- `bun run build`: build all packages and apps.
- `bun run test`: run the workspace test suite.
- `bun run lint`: run custom lint scripts for tokens, imports, env access, console usage, stories, and unused imports.
- `bun run storybook`: launch Storybook at `http://localhost:6006`.

## Coding Style & Naming Conventions
- Use TypeScript throughout.
- Prefer ASCII and keep comments minimal and high-signal.
- Components: lowercase file names with hyphens, e.g. `button.tsx`, `dialog.stories.tsx`.
- Tests: colocate with source using `*.test.ts` or `*.test.tsx`.
- Shared contracts must be imported from `@winning/types`.
- Frontend styling must use semantic Tailwind tokens such as `rounded-panel`, `p-space-card`, and `shadow-surface`; avoid raw Tailwind spacing, radius, shadow, and color utilities.

## Testing Guidelines
- Frontend and shared package tests use Vitest.
- Keep tests near the code they cover.
- Add or update tests when changing route behavior, shared schemas, or reusable UI components.
- Run `bun run test` before opening a PR.

## Commit & Pull Request Guidelines
- Use short, imperative commit messages, e.g. `fix: correct semantic shadow lint`.
- Keep commits focused; avoid mixing infra, API, and UI changes without reason.
- PRs should include:
  - a brief summary of what changed
  - linked issue or context when applicable
  - screenshots for UI changes
  - note of any Docker, env, or migration impact

## Security & Configuration Tips
- Store env files only in `apps/web` and `apps/api`.
- Use `.env.example` in each app as the template.
- Docker services run on the `winning` network; use `make down` to stop the local infrastructure cleanly.
- On Render, browser-facing auth/OAuth callbacks should use the `legendary-web.onrender.com/api/...` URL because the web service rewrites `/api/*` to the API and preserves same-site cookie behavior; only server-to-server webhooks should point directly at `legendary-api.onrender.com`.
