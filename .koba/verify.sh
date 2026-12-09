#!/usr/bin/env bash
# This project's verification. Called from koba-verify. Exit code 0 means pass.
# Evidence (screenshots and so on) goes in $KOBA_EVIDENCE_DIR.
set -euo pipefail

echo "== lint"
npm run --silent lint

echo "== type check"
npm run --silent typecheck

echo "== unit tests"
npm run --silent test

# The iOS simulator exists only on macOS. On the developer's Mac, where koba-verify runs before every pull request,
# the E2E check always runs. On pull requests CI runs on Linux and stops after the unit tests: a macOS runner took
# 16 to 19 minutes and failed for reasons outside the app (record 2026-12-09-01). After a merge to main, CI runs
# this again on macOS (`koba / after-merge`), E2E included.
if [ "$(uname -s)" = "Darwin" ]; then
  echo "== E2E on the iOS simulator (including the build)"
  bash .koba/e2e-ios.sh
else
  echo "== E2E on the iOS simulator: SKIPPED (this machine is not macOS; it runs in koba-verify on a Mac)"
fi
