#!/usr/bin/env bash
# The preparation that koba-run runs first in a new worktree.
# $KOBA_MAIN_DIR is the folder of the original repository.
set -euo pipefail

if [ -d node_modules ]; then
  exit 0
fi

# If the dependencies are the same as in the original folder, clone node_modules (including the browser for E2E) and use it.
# On macOS APFS, cp -c shares the contents, so it takes almost no time or space.
if [ -d "$KOBA_MAIN_DIR/node_modules" ] && cmp -s package-lock.json "$KOBA_MAIN_DIR/package-lock.json"; then
  cp -cR "$KOBA_MAIN_DIR/node_modules" node_modules
else
  npm ci
  PLAYWRIGHT_BROWSERS_PATH=0 npx playwright install chromium
fi
