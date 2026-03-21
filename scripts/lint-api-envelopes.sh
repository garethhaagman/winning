#!/usr/bin/env sh

set -eu

ENVELOPE_MATCHES="$(
  rg -n '(response|res)\.json\(\s*\{' apps/api/src \
    -g '!apps/api/src/lib/http.ts' \
    || true
)"

if [ -n "$ENVELOPE_MATCHES" ]; then
  echo "API envelope lint failed: use successResponse() or errorResponse() instead of ad hoc JSON envelopes."
  echo "$ENVELOPE_MATCHES"
  exit 1
fi

echo "API envelope lint passed."
