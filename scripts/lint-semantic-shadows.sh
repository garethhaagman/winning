#!/usr/bin/env sh

set -eu

SHADOW_MATCHES="$(
  rg -n '\bshadow(?:-(?:sm|md|lg|xl|2xl|inner|none))?\b|\bshadow-\[[^]]+\]' \
    apps/web/src \
    -g '*.ts' -g '*.tsx' |
    rg -v 'shadow-(surface|overlay)' \
    || true
)"

if [ -n "$SHADOW_MATCHES" ]; then
  echo "Semantic shadow lint failed: use semantic shadow tokens such as shadow-surface or shadow-overlay."
  echo "$SHADOW_MATCHES"
  exit 1
fi

echo "Semantic shadow lint passed."
