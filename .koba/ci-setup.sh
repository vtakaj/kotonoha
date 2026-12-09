#!/usr/bin/env bash
# Prepares a fresh CI runner for .koba/verify.sh: install dependencies and tools here.
# Runs before the verification in the `koba / verify` job. The runner is Linux, where verify.sh runs lint, the
# type check, and the unit tests; the iOS E2E check runs only on a Mac (see .koba/verify.sh).
set -euo pipefail

npm ci
