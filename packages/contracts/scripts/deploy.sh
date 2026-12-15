#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

NETWORK="${NETWORK:-testnet}"
SECONDS_PER_DAY="${SECONDS_PER_DAY:-60}"
WASM=target/wasm32v1-none/release
OUT=deployments/$NETWORK.json

for identity in sunnyfi-admin sunnyfi-keeper sunnyfi-feeder sunnyfi-creator sunnyfi-autopilot; do
  stellar keys address "$identity" >/dev/null 2>&1 || stellar keys generate "$identity" --network "$NETWORK" --fund
done

address() { stellar keys address "$1"; }

deploy() {
  local wasm=$1
  shift
  stellar contract deploy --wasm "$WASM/$wasm.wasm" --source-account sunnyfi-admin --network "$NETWORK" -- "$@" 2>/dev/null | tail -1
}

invoke() {
  local id=$1 source=$2
  shift 2
  stellar contract invoke --id "$id" --source-account "$source" --network "$NETWORK" -- "$@" >/dev/null 2>&1
}

stellar contract build >/dev/null 2>&1

DEPLOYED_LEDGER=$(curl -s -X POST https://soroban-testnet.stellar.org -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"getLatestLedger"}' | python3 -c 'import json,sys;print(json.load(sys.stdin)["result"]["sequence"])')

ADMIN=$(address sunnyfi-admin)
KEEPER=$(address sunnyfi-keeper)
FEEDER=$(address sunnyfi-feeder)
ASSETS='["XLM","BTC","EURC"]'

USDC=$(deploy mock_usdc --admin "$ADMIN")
VOUCHER=$(deploy voucher --admin "$ADMIN")
YIELD=$(deploy mock_yield --admin "$ADMIN" --usdc "$USDC" --apr 500000 --seconds_per_day "$SECONDS_PER_DAY")
VAULT=$(deploy vault --admin "$ADMIN" --usdc "$USDC" --voucher "$VOUCHER" --yield_source "$YIELD" --seconds_per_day "$SECONDS_PER_DAY" --max_apr 1500000)
RESERVE=$(deploy reserve --usdc "$USDC" --voucher "$VOUCHER" --vault "$VAULT")
MANDATE=$(deploy mandate --admin "$ADMIN" --voucher "$VOUCHER")
RATIONALE=$(deploy rationale --admin "$ADMIN")
ORACLE=$(deploy mock_oracle --admin "$FEEDER" --decimals 14 --resolution 300 --assets "$ASSETS")
BACKUP_ORACLE=$(deploy mock_oracle --admin "$FEEDER" --decimals 8 --resolution 300 --assets "$ASSETS")
GUARD=$(deploy oracle_guard --admin "$ADMIN" --primary "$ORACLE" --secondaries "[\"$BACKUP_ORACLE\"]" \
  --config '{"max_age":600,"max_deviation_bps":"200","breaker_bps":"1500","breaker_window":3600}' --assets "$ASSETS")
MARKET=$(deploy market --admin "$ADMIN" --voucher "$VOUCHER" --mandate "$MANDATE" --rationale "$RATIONALE" \
  --guard "$GUARD" --keeper "$KEEPER" \
  --config '{"min_duration":600,"max_duration":1209600,"close_before":120,"resolve_delay":60,"void_after":1800,"strike_band_bps":"2000","max_open":20,"bond":"0","fee_bps":"200"}')

invoke "$USDC" sunnyfi-admin set_minter --minter "$YIELD"
invoke "$YIELD" sunnyfi-admin set_vault --vault "$VAULT"
invoke "$VOUCHER" sunnyfi-admin link --vault "$VAULT" --market "$MARKET" --reserve "$RESERVE" --guard "$KEEPER"
invoke "$VAULT" sunnyfi-admin link --reserve "$RESERVE" --mandate "$MANDATE"
invoke "$MANDATE" sunnyfi-admin link_market --market "$MARKET"
invoke "$RATIONALE" sunnyfi-admin link_market --market "$MARKET"

cat >"$OUT" <<JSON
{
  "network": "$NETWORK",
  "rpcUrl": "https://soroban-testnet.stellar.org",
  "networkPassphrase": "Test SDF Network ; September 2015",
  "secondsPerDay": $SECONDS_PER_DAY,
  "deployedLedger": $DEPLOYED_LEDGER,
  "accounts": {
    "admin": "$ADMIN",
    "keeper": "$KEEPER",
    "feeder": "$FEEDER",
    "creator": "$(address sunnyfi-creator)",
    "autopilot": "$(address sunnyfi-autopilot)"
  },
  "contracts": {
    "usdc": "$USDC",
    "voucher": "$VOUCHER",
    "yieldSource": "$YIELD",
    "vault": "$VAULT",
    "reserve": "$RESERVE",
    "mandate": "$MANDATE",
    "rationale": "$RATIONALE",
    "oracle": "$ORACLE",
    "backupOracle": "$BACKUP_ORACLE",
    "guard": "$GUARD",
    "market": "$MARKET"
  }
}
JSON

cat "$OUT"
