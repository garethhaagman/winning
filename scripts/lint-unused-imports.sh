#!/usr/bin/env sh

set -eu

bun run --cwd apps/api tsc --noEmit -p tsconfig.json
bun run --cwd apps/web tsc --noEmit -p tsconfig.app.json
bun run --cwd packages/types tsc --noEmit -p tsconfig.json

echo "Unused import lint passed."
