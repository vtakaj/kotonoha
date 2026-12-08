#!/usr/bin/env bash
# This project's verification. Called from koba-verify. Exit code 0 means pass.
# Evidence (screenshots and so on) goes in $KOBA_EVIDENCE_DIR.
set -euo pipefail

echo "== lint"
npm run --silent lint

echo "== unit tests"
npm run --silent test

echo "== E2E (including type checking and the build)"
npm run --silent e2e
