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

# The E2E check on the iOS simulator is off the gate for now (decided by the owner on 2026-12-13): with ten flows it
# added a build and the flows to every run, and after a merge the macOS runner took 33 to 40 minutes and failed for
# reasons outside the app three times in four. The flows stay in e2e/ and are run by hand (`npm run e2e:ios`) or with
# KOBA_E2E=1; when and where they run regularly (a nightly run, for instance) is not decided yet.
if [ "${KOBA_E2E:-0}" = "1" ] && [ "$(uname -s)" = "Darwin" ]; then
  echo "== E2E on the iOS simulator (including the build)"
  bash .koba/e2e-ios.sh
else
  echo "== E2E on the iOS simulator: SKIPPED (off the gate; run it with KOBA_E2E=1 on a Mac, or npm run e2e:ios)"
fi
