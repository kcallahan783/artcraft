#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
node offline/build.mjs
echo "Canvas built in offline/dist. See OFFLINE.md."
