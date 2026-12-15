#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

WASM=../contracts/target/wasm32v1-none/release
OUT=src/generated
SCRATCH=$(mktemp -d)

rm -rf "$OUT"
mkdir -p "$OUT"
cp ../contracts/deployments/testnet.json src/testnet.json

for contract in mock_usdc voucher vault reserve mandate rationale market oracle_guard mock_oracle; do
  npx -y @stellar/stellar-sdk@17.4.0 generate --wasm "$WASM/$contract.wasm" --contract-name "$contract" \
    --output-dir "$SCRATCH/$contract" --overwrite >/dev/null
  mkdir -p "$OUT/$contract"
  cp "$SCRATCH/$contract/src/"*.ts "$OUT/$contract/"
done

node scripts/tidy-generated.mjs "$OUT"
rm -rf "$SCRATCH"
