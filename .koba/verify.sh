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

echo "== E2E on the iOS simulator (including the build)"
bash .koba/e2e-ios.sh
