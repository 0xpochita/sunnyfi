import { readOverrides, writeOverrides } from "./overrides";
import type { OracleMode } from "./overrides";
import { ASSETS } from "./prices";
import type { Asset } from "./prices";
import { nowSeconds, say } from "./runtime";

const MODES: readonly OracleMode[] = ["stale", "jump", "deviate"];

const [command = "", assetArg = "XLM", minutesArg = "15"] = process.argv.slice(2);
const asset = assetArg.toUpperCase();

const isMode = (value: string): value is OracleMode => (MODES as readonly string[]).includes(value);
const isAsset = (value: string): value is Asset => (ASSETS as readonly string[]).includes(value);

if (command === "clear") {
  writeOverrides({});
  say("oracle", "cleared all overrides, the feeder writes real prices again");
} else if (isMode(command) && isAsset(asset)) {
  const until = nowSeconds() + Number(minutesArg) * 60;
  writeOverrides({ ...readOverrides(), [asset]: { mode: command, until } });
  say("oracle", `${asset} is now ${command} for ${minutesArg} minutes`);
} else {
  say("oracle", "usage: pnpm oracle <stale|jump|deviate|clear> [XLM|BTC|EURC] [minutes]");
  process.exitCode = 1;
}
