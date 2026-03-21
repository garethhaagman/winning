#!/usr/bin/env sh

set -eu

CONSOLE_MATCHES="$(
  rg -n '\bconsole\.(log|debug|info|warn|error|trace)\s*\(' \
    apps/api/src apps/web/src packages/types/src \
    -g '*.ts' -g '*.tsx' \
    || true
)"

if [ -n "$CONSOLE_MATCHES" ]; then
  echo "Console lint failed: console.* usage is not allowed in source files."
  echo "$CONSOLE_MATCHES"
  exit 1
fi

echo "Console lint passed."
