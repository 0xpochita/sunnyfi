import type { Mandate } from "./generated/mandate";
import { toUnits } from "./units";

export interface MandateLimits {
  readonly assets: readonly string[];
  readonly maxPerMarket: number;
  readonly maxPerDay: number;
  readonly maxOpenMarkets: number;
  readonly minMinutesToExpiry: number;
  readonly validDays: number;
}

export const toChainMandate = (limits: MandateLimits, nowSeconds: number): Mandate => ({
  assets: [...limits.assets],
  max_per_market: toUnits(limits.maxPerMarket),
  max_per_day: toUnits(limits.maxPerDay),
  max_open_markets: limits.maxOpenMarkets,
  min_seconds_to_expiry: BigInt(limits.minMinutesToExpiry * 60),
  expires_at: BigInt(nowSeconds + limits.validDays * 86_400),
});
