#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/../../.."

ENV_FILE=.env.local
touch "$ENV_FILE"

set_var() {
  local name=$1 value=$2
  grep -v "^$name=" "$ENV_FILE" >"$ENV_FILE.tmp" || true
  echo "$name=$value" >>"$ENV_FILE.tmp"
  mv "$ENV_FILE.tmp" "$ENV_FILE"
}

set_var SUNNYFI_FEEDER_SECRET "$(stellar keys show sunnyfi-feeder)"
set_var SUNNYFI_CREATOR_SECRET "$(stellar keys show sunnyfi-creator)"
set_var SUNNYFI_KEEPER_SECRET "$(stellar keys show sunnyfi-keeper)"
set_var SUNNYFI_AUTOPILOT_SECRET "$(stellar keys show sunnyfi-autopilot)"

echo "Agent keys written to $ENV_FILE"
