#!/usr/bin/env bash
set -euo pipefail

project_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$project_root"

dependencies_marker="node_modules/.dev-dependencies-lock-hash"
dependencies_hash="$(sha256sum package.json package-lock.json | sha256sum | awk '{print $1}')"

if [[ ! -f "$dependencies_marker" || "$(<"$dependencies_marker")" != "$dependencies_hash" ]]; then
  npm ci
  printf '%s\n' "$dependencies_hash" > "$dependencies_marker"
fi

npm run docker:up

server_status=0
npm run dev || server_status=$?
npm run docker:down

exit "$server_status"
