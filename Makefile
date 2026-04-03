SHELL := /bin/zsh

.PHONY: install dev build test lint format up rebuild down restart logs tui storybook build-storybook db-generate db-migrate db-push nuke

install:
	bun install

dev:
	bun run dev

build:
	bun run build

test:
	bun run test

lint:
	bun run lint

format:
	@echo "No formatter configured."

storybook:
	bun run storybook

build-storybook:
	bun run build-storybook

up:
	docker compose up -d --wait --remove-orphans

rebuild:
	docker compose up -d --force-recreate --wait --remove-orphans

down:
	docker compose down --remove-orphans

restart: down up

logs:
	docker compose logs -f postgres redis minio

tui:
	chmod +x scripts/dev-tui.sh
	./scripts/dev-tui.sh

db-generate:
	bun run db:generate

db-migrate:
	bun run db:migrate

db-push:
	bun run db:push

nuke:
	docker compose exec postgres psql -U winning -d winning -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
	$(MAKE) db-migrate
