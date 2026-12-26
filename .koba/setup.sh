#!/usr/bin/env bash
# The preparation that koba-run runs first in a new worktree.
# $KOBA_MAIN_DIR is the folder of the original repository.
set -euo pipefail

# koba-run (v0.18.0 and later) runs this a second time when the spec's patch changes package-lock.json, with only the
# patch's dependency files applied and their paths in $KOBA_DEPS_FROM_PATCH. Install from that lock file then, even
# though node_modules is already there (kotonoha#635, koba#36).
if [ -n "${KOBA_DEPS_FROM_PATCH:-}" ]; then
  npm ci
  exit 0
fi

if [ -d node_modules ]; then
  exit 0
fi

# If the dependencies are the same as in the original folder, clone node_modules and use it.
# On macOS APFS, cp -c shares the contents, so it takes almost no time or space.
# The original folder's node_modules can be behind its own package.json: after a merge that added a dependency,
# koba-sync moves the files but installs nothing (record 2026-12-09-03). `npm ls` fails when something is missing.
if [ -d "$KOBA_MAIN_DIR/node_modules" ] && cmp -s package-lock.json "$KOBA_MAIN_DIR/package-lock.json" \
  && (cd "$KOBA_MAIN_DIR" && npm ls --depth=0 >/dev/null 2>&1); then
  cp -cR "$KOBA_MAIN_DIR/node_modules" node_modules
else
  npm ci
fi
