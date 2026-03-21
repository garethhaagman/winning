FROM oven/bun:1.3.10 AS base

WORKDIR /app

COPY package.json bun.lock bunfig.toml ./
COPY apps/api/package.json apps/api/package.json
COPY packages/shared-types/package.json packages/shared-types/package.json

RUN bun install

COPY . .

EXPOSE 3001

CMD ["bun", "run", "--cwd", "apps/api", "dev"]
