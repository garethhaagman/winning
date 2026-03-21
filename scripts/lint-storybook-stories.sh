#!/usr/bin/env sh

set -eu

MISSING_STORIES=""

for component in $(find apps/web/src/components -type f -name '*.tsx' ! -name '*.stories.tsx' ! -name '*.test.tsx'); do
  story_path="${component%.tsx}.stories.tsx"

  if [ ! -f "$story_path" ]; then
    MISSING_STORIES="${MISSING_STORIES}${component}\n"
  fi
done

if [ -n "$MISSING_STORIES" ]; then
  echo "Storybook lint failed: each component in apps/web/src/components must have a matching .stories.tsx file."
  printf "%b" "$MISSING_STORIES"
  exit 1
fi

echo "Storybook story lint passed."
