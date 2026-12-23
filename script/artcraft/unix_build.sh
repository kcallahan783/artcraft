#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
node offline/build.mjs
exec cargo build --release --frozen -p artcraft
