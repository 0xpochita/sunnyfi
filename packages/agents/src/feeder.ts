import { toPriceUnits } from "@sunnyfi/sdk";
import type { Sunnyfi } from "@sunnyfi/sdk";
import { readOverrides } from "./overrides";
import { ASSETS } from "./prices";
import type { SpotPrices } from "./prices";
import { nowSeconds, say } from "./runtime";

const JUMP = 1.2;
const DEVIATION = 1.05;
const BACKUP_NOISE = 0.001;

const toBackupUnits = (price: number): bigint => BigInt(Math.round(price * 1e8));

export const createFeeder = (sunny: Sunnyfi, spot: () => Promise<SpotPrices>) => async () => {
  const prices = await spot();
  const overrides = readOverrides();
  const primary = new Map<string, bigint>();
  const backup = new Map<string, bigint>();
  for (const asset of ASSETS) {
    const mode = overrides[asset]?.mode;
    if (mode === "stale") continue;
    const price = prices[asset] * (mode === "jump" ? JUMP : 1);
    const backupPrice =
      price * (mode === "deviate" ? DEVIATION : 1 + (Math.random() - 0.5) * BACKUP_NOISE);
    primary.set(asset, toPriceUnits(price.toFixed(10)));
    backup.set(asset, toBackupUnits(backupPrice));
  }
  if (primary.size === 0) return;
  const timestamp = BigInt(nowSeconds());
  const written = await sunny.setPrices("primary", primary, timestamp);
  await sunny.setPrices("backup", backup, timestamp);
  const summary = [...primary.keys()].map(
    (asset) => `${asset} ${prices[asset as keyof SpotPrices]}`,
  );
  say(
    "feeder",
    `${summary.join(" · ")} ${Object.keys(overrides).length ? JSON.stringify(overrides) : ""} ${written.hash.slice(0, 8)}`,
  );
};
