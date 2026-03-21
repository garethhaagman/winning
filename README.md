# winning

Bun workspace monorepo with:

- `apps/web`: Vite + React + Tailwind + React Router
- `apps/api`: Express + Prisma + Redis + Pino
- `packages/shared-types`: shared Zod schemas and inferred types

## Conventions

- Frontend routing and data ownership live in `react-router-dom` routes/loaders.
- Backend flow is `route -> controller -> service -> repository`.
- API responses use a standard JSON envelope.
- Shared contracts live in `@winning/shared-types`.

See [docs/architecture.md](/Users/garethhaagman/Documents/winning/docs/architecture.md) for the baseline structure.

## Commands

```bash
bun install
bun run dev
bun run build
bun run test
bun run format
```

Or use `make`:

```bash
make dev
make test
make up
make down
make tui
```

## Docker

```bash
docker compose up --build
```
