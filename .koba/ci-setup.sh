#!/usr/bin/env bash
# Prepares a fresh CI runner for .koba/verify.sh: install dependencies and tools here.
# `koba / verify` runs on Linux, where verify.sh runs lint, the type check, and the unit tests.
# `koba / after-merge` runs on macOS, where verify.sh also runs the iOS E2E check (see .koba/verify.sh).
set -euo pipefail

npm ci
# Maestro drives the simulator in the E2E check. Installed the way its documentation gives for macOS.
if [ "$(uname -s)" = "Darwin" ] && ! command -v maestro >/dev/null; then
  brew tap mobile-dev-inc/tap
  brew install mobile-dev-inc/tap/maestro
  maestro --version
fi
