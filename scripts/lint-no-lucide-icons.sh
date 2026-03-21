#!/usr/bin/env sh

set -eu

LUCIDE_MATCHES="$(
  rg -n 'lucide-react|from ['\''"]lucide-react['\''"]' \
    apps/web/src apps/api/src packages/types/src \
    -g '*.ts' -g '*.tsx' \
    || true
)"

if [ -n "$LUCIDE_MATCHES" ]; then
  echo "Icon lint failed: lucide icons are banned. Use @phosphor-icons/react instead."
  echo "$LUCIDE_MATCHES"
  exit 1
fi

echo "Icon lint passed."
