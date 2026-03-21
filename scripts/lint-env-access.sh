#!/usr/bin/env sh

set -eu

PROCESS_ENV_MATCHES="$(
  rg -n 'process\.env' apps/api/src packages/types/src apps/web/src \
    -g '!apps/api/src/lib/env.ts' \
    || true
)"

if [ -n "$PROCESS_ENV_MATCHES" ]; then
  echo "Env lint failed: access environment variables only through the parsed env module."
  echo "$PROCESS_ENV_MATCHES"
  exit 1
fi

echo "Env lint passed."
