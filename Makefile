SHELL := /bin/zsh

.PHONY: install dev build lint format up down restart db-generate db-migrate db-push

install:
	bun install

dev:
	bun run dev

build:
	bun run build

lint:
	bun run format:check

format:
	bun run format

up:
	docker compose up --build -d

down:
	docker compose down

restart: down up

db-generate:
	bun run db:generate

db-migrate:
	bun run db:migrate

db-push:
	bun run db:push
