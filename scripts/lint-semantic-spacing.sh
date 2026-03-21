#!/usr/bin/env sh

set -eu

SPACING_MATCHES="$(
  rg -n '\b(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|space-x|space-y)-(?:px|0(?:\.5)?|1(?:\.5)?|2(?:\.5)?|3(?:\.5)?|4|5|6|7|8|9|10|11|12|14|16|20|24|28|32|36|40|44|48|52|56|60|64|72|80|96)\b|\b(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|space-x|space-y)-\[[^]]+\]' \
    apps/web/src \
    -g '*.ts' -g '*.tsx' \
    || true
)"

if [ -n "$SPACING_MATCHES" ]; then
  echo "Semantic spacing lint failed: use spacing tokens from the Tailwind theme."
  echo "$SPACING_MATCHES"
  exit 1
fi

echo "Semantic spacing lint passed."
