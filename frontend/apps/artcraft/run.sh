#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
node offline/build.mjs
exec cargo run --frozen -p artcraft
