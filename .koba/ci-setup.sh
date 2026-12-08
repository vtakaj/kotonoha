#!/usr/bin/env bash
# Prepares a fresh CI runner for .koba/verify.sh: install dependencies and tools here.
# Runs before the verification in the `koba / verify` job. The runner is macOS (the iOS simulator needs it).
set -euo pipefail

npm ci
# Maestro drives the simulator in the E2E check. Installed the way its documentation gives for macOS.
if ! command -v maestro >/dev/null; then
  brew tap mobile-dev-inc/tap
  brew install mobile-dev-inc/tap/maestro
fi
maestro --version
