#!/usr/bin/env sh

set -eu

FETCH_MATCHES="$(
  rg -n '\bfetch\(' apps/web/src \
    -g '!apps/web/src/lib/api-client.ts' \
    -g '!apps/web/src/routes/**' \
    || true
)"

if [ -n "$FETCH_MATCHES" ]; then
  echo "Fetch lint failed: direct fetch() is only allowed in apps/web/src/lib/api-client.ts and route files."
  echo "$FETCH_MATCHES"
  exit 1
fi

echo "Fetch lint passed."
