import { fromPriceUnits, toPriceUnits } from "@sunnyfi/sdk";
import type { Sunnyfi } from "@sunnyfi/sdk";
import { ASSETS } from "./prices";
import type { Asset } from "./prices";
import { describeError, nowSeconds, say } from "./runtime";

const TICKS: Record<Asset, number> = { XLM: 0.0005, BTC: 25, EURC: 0.0005 };
const MIN_LIFETIME_SECONDS = 20 * 60;

export const proposeStrike = (
  asset: Asset,
  price: number,
  random: () => number = Math.random,
): number => {
  const offset = (random() - 0.5) * 0.012;
  const tick = TICKS[asset];
  return Math.round((price * (1 + offset)) / tick) * tick;
};

export const createMarketCreator = (sunny: Sunnyfi) => async () => {
  const now = nowSeconds();
  const markets = await sunny.getMarkets();
  const live = markets.filter(
    (market) => market.status.tag === "Open" && Number(market.expiry) - now > MIN_LIFETIME_SECONDS,
  );
  for (const asset of ASSETS) {
    if (live.some((market) => market.asset === asset)) continue;
    try {
      const guarded = await sunny.getGuardedPrice(asset, BigInt(now));
      const strike = proposeStrike(asset, fromPriceUnits(guarded.price));
      const expiry = now + (30 + Math.floor(Math.random() * 45)) * 60;
      const receipt = await sunny.propose(asset, toPriceUnits(strike.toFixed(8)), BigInt(expiry));
      say(
        "creator",
        `proposed #${receipt.value} ${asset} above ${strike.toFixed(asset === "BTC" ? 0 : 4)} ${receipt.hash.slice(0, 8)}`,
      );
    } catch (error) {
      say("creator", `${asset}: ${describeError(error)}`);
    }
  }
};
