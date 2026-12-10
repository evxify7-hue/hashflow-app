#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")"

if ! command -v npx >/dev/null 2>&1; then
  local_node="$HOME/.local/node-v22.23.5-darwin-x64/bin"
  if [ -x "$local_node/npx" ]; then
    PATH="$local_node:$PATH"
    export PATH
  else
    printf 'Node.js/npm is not available. Install Node.js LTS and retry.\n' >&2
    exit 1
  fi
fi

set_secret() {
  local name="$1"
  local value

  printf 'Enter %s (input hidden): ' "$name" >&2
  IFS= read -r -s value
  printf '\n' >&2
  if [ -z "$value" ]; then
    printf '%s cannot be empty.\n' "$name" >&2
    return 1
  fi

  if ! printf '%s' "$value" | npx wrangler secret put "$name"; then
    unset value
    return 1
  fi
  unset value
}

set_secret BOT_TOKEN
set_secret TON_RECEIVER
set_secret TONCENTER_API_KEY
set_secret ADMIN_SECRET
set_secret ADMIN_LOGIN
set_secret ADMIN_PASSWORD

printf 'All required Cloudflare secrets were submitted to Wrangler.\n'
