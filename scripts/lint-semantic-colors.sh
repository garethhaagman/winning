#!/usr/bin/env sh

set -eu

HEX_MATCHES="$(
  rg -n '#[0-9A-Fa-f]{3,8}' \
    apps/web/src \
    apps/web/index.html \
    apps/web/tailwind.config.ts \
    -g '!apps/web/src/assets/**' \
    || true
)"
UTILITY_MATCHES="$(
  rg -n '(bg|text|border|from|via|to|ring|outline|fill|stroke)-[a-z]+-[0-9]{2,3}' \
    apps/web/src \
    apps/web/index.html \
    apps/web/tailwind.config.ts \
    -g '!apps/web/src/assets/**' \
    || true
)"

if [ -n "$HEX_MATCHES" ]; then
  echo "Semantic color lint failed: found raw hex colors in frontend source."
  echo "$HEX_MATCHES"
  exit 1
fi

if [ -n "$UTILITY_MATCHES" ]; then
  echo "Semantic color lint failed: found non-semantic Tailwind color utilities in frontend source."
  echo "$UTILITY_MATCHES"
  exit 1
fi

echo "Semantic color lint passed."
