#!/usr/bin/env sh

set -eu

DISALLOWED_SHARED_SYMBOL_MATCHES="$(
  rg -n "import .*\\b(ApiHealth|ApiHealthResponse|ApiHealthSchema|ApiHealthResponseSchema|ApiError|ApiErrorEnvelope|ApiErrorEnvelopeSchema|ApiSuccessEnvelope|ApiSuccessEnvelopeSchema|ApiEnvelopeSchema|DependencyStatus|DependencyStatusSchema)\\b.*from ['\"](?!@winning/types['\"]).*['\"]" \
    apps/api/src apps/web/src \
    -g '*.ts' -g '*.tsx' \
    -P \
    || true
)"

if [ -n "$DISALLOWED_SHARED_SYMBOL_MATCHES" ]; then
  echo "Shared import lint failed: shared contract symbols must come from @winning/types."
  echo "$DISALLOWED_SHARED_SYMBOL_MATCHES"
  exit 1
fi

echo "Shared import lint passed."
