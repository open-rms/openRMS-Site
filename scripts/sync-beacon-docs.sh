#!/usr/bin/env bash
# Copy the openRMS Beacon user guide into the Site (the prod build has no checkout of the private
# Beacon repo). Files are read from a Beacon commit (default: origin/main) without touching that
# checkout, copied unedited; SOURCE records the commit.
# Usage: pnpm sync:beacon-docs [REF]   (Beacon checkout: BEACON=../openRMS-Beacon)
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=${BEACON:-../openRMS-Beacon}
REF=${1:-origin/main}
DEST=src/content/beacon
FILES="README.md install.md configuration.md channels.md declared-state.md tray-tui-gui.md troubleshooting.md"
git -C "$SRC" fetch -q || echo "warning: couldn't fetch the Beacon repo; using what is there" >&2
mkdir -p "$DEST"
for f in $FILES; do git -C "$SRC" show "$REF:docs/$f" > "$DEST/$f"; done
printf 'openRMS-Beacon %s (docs/, PLAN.md left out). Refresh: pnpm sync:beacon-docs [REF]\n' \
  "$(git -C "$SRC" log -1 --format='%h %cs' "$REF" -- docs)" > "$DEST/SOURCE"
cat "$DEST/SOURCE"
