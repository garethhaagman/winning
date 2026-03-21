#!/usr/bin/env sh

set -eu

RADIUS_MATCHES="$(
  rg -n '\brounded(?:-(?:none|sm|md|lg|xl|2xl|3xl|full))?\b|\brounded-\[[^]]+\]' \
    apps/web/src \
    -g '*.ts' -g '*.tsx' |
    rg -v 'rounded-(control|panel|dialog|pill)' \
    || true
)"

if [ -n "$RADIUS_MATCHES" ]; then
  echo "Semantic radius lint failed: use semantic radius tokens such as rounded-control, rounded-panel, or rounded-dialog."
  echo "$RADIUS_MATCHES"
  exit 1
fi

echo "Semantic radius lint passed."
