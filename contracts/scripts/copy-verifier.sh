#!/usr/bin/env bash
set -euo pipefail
# Copies the audited Semaphore v4 verifier (embedded vkey) into the contracts source tree.
# Run after `npm install` in contracts/.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="$ROOT/node_modules/@semaphore-protocol/contracts/contracts/base/SemaphoreVerifier.sol"
DST="$ROOT/src/verifiers/SemaphoreVerifier.sol"
if [ ! -f "$SRC" ]; then
  echo "Missing $SRC. Run: npm install @semaphore-protocol/contracts" >&2
  exit 1
fi
cp "$SRC" "$DST"
echo "Copied SemaphoreVerifier.sol (vkey embedded). Commit the copied file for reproducible builds."
