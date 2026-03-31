<h1 align="center">Legendary</h1>

<p align="center">
  <img src="assets/legendary.png" alt="Legendary" width="200" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Bun-1.3-000?logo=bun&logoColor=white" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-5-000?logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white" />
  <img src="https://img.shields.io/badge/Deployed_on-Render-46E3B7?logo=render&logoColor=white" />
</p>

<p align="center">
  <a href="https://legendary-web.onrender.com"><strong>View the live app</strong></a>
</p>

Legendary is the missing layer between your code and your sales team. It connects to your GitHub repositories and Slack workspace, watches for pull requests and pushes to main, and turns each change into clear, usable knowledge that sales can act on immediately. Engineering no longer repeats itself explaining what shipped. Sales no longer guesses what the product does. When you ship, your team is ready to sell.

## Quickstart

You need [Docker](https://docs.docker.com/get-docker/) and [Bun](https://bun.sh/) installed.

**1. Clone and configure**

```sh
git clone https://github.com/garethhaagman/winning.git
cd winning
cp apps/api/.env.example apps/api/.env
```

Edit `apps/api/.env` with your credentials. At minimum you need WorkOS keys for authentication. GitHub and Slack integrations are optional for local development.

**2. Start infrastructure**

```sh
make up
```

This brings up PostgreSQL 16, Redis 7 and MinIO only. The frontend and API run directly on your machine via Bun.

**3. Install dependencies and set up the database**

```sh
bun install
bun run db:generate
bun run db:push
```

**4. Start development servers**

```sh
bun run dev
```

The web app runs at `http://localhost:5173` and the API at `http://localhost:3001`.

## Integrations

### GitHub App

Legendary uses a GitHub App rather than OAuth for repository access. A GitHub App can act independently of a user after installation, supports fine-grained permissions and uses short-lived installation tokens. This makes it suitable for continuous monitoring, webhook-driven automation and organisation-wide installs where an admin approves access once for the entire team.

The app subscribes to `pull_request` and `push` events. On each push to main it fetches the relevant context, reconciles the commits with their pull requests, and generates the output. The `Contents` permission provides HTTP git access for reading repository content and the `Pull requests` permission covers PR metadata and discussions.

### Slack

Legendary delivers its output to Slack. After connecting a workspace through the onboarding flow, summaries of merged changes are posted automatically. This keeps the sales team informed without anyone needing to write release notes manually.

## Useful commands

| Task | Command |
|---|---|
| Run tests | `bun run test` |
| Lint | `bun run lint` |
| Storybook | `bun run storybook` |
| Build all | `bun run build` |
| Database migration | `bun run db:migrate` |
| Start local infra | `make up` |
| View infra logs | `make logs` |
| Stop local infra | `make down` |
| Reset local database contents | `make nuke` |
