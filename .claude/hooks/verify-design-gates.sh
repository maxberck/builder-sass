#!/bin/bash
set -u

payload=$(cat)
active=$(printf '%s' "$payload" | jq -r '.stop_hook_active // false' 2>/dev/null || printf 'false')
if [ "$active" = "true" ]; then
  exit 0
fi

changed=$(git status --porcelain -- prisma/restaurants src/components/puck-blocks 2>/dev/null || true)
if [ -z "$changed" ]; then
  exit 0
fi

out=$(
  npx tsx src/components/puck-blocks/themes.test.ts 2>&1 &&
  npx tsx src/components/puck-blocks/variants.test.ts 2>&1 &&
  npx tsx prisma/restaurants/restaurants.test.ts 2>&1
)
status=$?

if [ "$status" -ne 0 ]; then
  reason=$(printf 'Design gates failed. Fix before finishing:\n%s' "$out" | jq -Rs .)
  printf '{"decision":"block","reason":%s}\n' "$reason"
  exit 0
fi

exit 0
