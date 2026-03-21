FROM oven/bun:1.3.10 AS base

WORKDIR /app

COPY package.json bun.lock bunfig.toml ./
COPY apps/web/package.json apps/web/package.json
COPY packages/shared-types/package.json packages/shared-types/package.json

RUN bun install

COPY . .

EXPOSE 5173

CMD ["bun", "run", "--cwd", "apps/web", "dev", "--host", "0.0.0.0", "--port", "5173"]
