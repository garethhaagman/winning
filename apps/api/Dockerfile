FROM oven/bun:1.3.10 AS base

WORKDIR /app

COPY package.json bun.lock bunfig.toml ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/types/package.json packages/types/package.json

RUN HUSKY=0 bun install

COPY . .

EXPOSE 3001

CMD ["bun", "run", "--cwd", "apps/api", "dev"]
