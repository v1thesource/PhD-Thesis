#!/usr/bin/env bash
# ==============================================================================
# verify.sh — Master CLI Verification Script
# PhD Thesis Interactive Dashboard
# Executes the automated opaque-box E2E test suite across Tiers 1-4.
# Returns exit code 0 on complete pass, non-zero on any failure.
# ==============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "=== PhD Thesis Verification Suite ==="
echo "Node runtime: $(node -v)"
echo "Target directory: $SCRIPT_DIR"

# Ensure dependencies in tests directory are available
if [ ! -d "tests/node_modules" ]; then
  echo "Installing tests dependencies..."
  (cd tests && npm install)
fi

# Run the master E2E test runner
node tests/run_e2e_tests.mjs
