#!/usr/bin/env bash
set -e

tsc -p tsconfig.build.json

tsc -w -p tsconfig.build.json --preserveWatchOutput &
tsc_pid=$!

cleanup() {
  kill "$tsc_pid" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

node --watch -r ./scripts/register-src-paths.js dist/main.js
