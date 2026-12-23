#!/usr/bin/env bash
# Reject any restoration of host updater or network access.
set -euo pipefail
manifest="$(dirname "$0")/flatpak.yml"
for permission in --share=network --talk-name=org.freedesktop.Flatpak --filesystem=xdg-data/ArtCraft/versions:ro; do
  if grep -Fxq -- "  - $permission" "$manifest"; then
    echo "Forbidden Flatpak permission: $permission" >&2
    exit 1
  fi
done
