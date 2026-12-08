#!/usr/bin/env bash
# Prepares a fresh CI runner for .koba/verify.sh: install dependencies and tools here.
# Runs before the verification in the `koba / verify` job.
set -euo pipefail

npm ci
# The E2E browser goes inside node_modules, the same place `npm run e2e` looks for it.
PLAYWRIGHT_BROWSERS_PATH=0 npx playwright install --with-deps chromium
