# Architecture

## Frontend

- Routing uses `react-router-dom`.
- Route loaders own data fetching.
- API responses are parsed with shared Zod schemas from `@winning/shared-types`.

## Backend

- `routes/` maps URLs to controllers.
- `controllers/` adapt HTTP requests and responses.
- `services/` hold application logic.
- `repositories/` own infrastructure access such as Prisma and Redis.
- `lib/` contains environment, logging, HTTP helpers, and clients.

## Contracts

- API responses use a standard envelope.
- Success: `{ success: true, data: ... }`
- Error: `{ success: false, error: { code, message, details? } }`
- Shared runtime schemas live in `packages/shared-types`.

## Infrastructure

- PostgreSQL and Redis run through Docker Compose on the `winning` network.
- Docker Compose is set up for live-reload development.
- Redis is available for caching and future queue/work distribution.

## Testing

- Vitest is the default test runner everywhere.
- Backend tests focus on application services and API behavior.
- Frontend tests focus on routed views and route-owned data rendering.
