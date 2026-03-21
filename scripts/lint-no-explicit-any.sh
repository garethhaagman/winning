#!/usr/bin/env sh

set -eu

ANY_MATCHES="$(
  rg -n '\bany\b' apps/api/src apps/web/src packages/types/src \
    -g '*.ts' -g '*.tsx' \
    || true
)"

if [ -n "$ANY_MATCHES" ]; then
  echo "Any lint failed: explicit 'any' is not allowed in source files."
  echo "$ANY_MATCHES"
  exit 1
fi

echo "Any lint passed."
