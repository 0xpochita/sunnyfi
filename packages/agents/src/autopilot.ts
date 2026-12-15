import { Side, fromPriceUnits, fromUnits, toUnits } from "@sunnyfi/sdk";
import type { ChainIndex, Market, Sunnyfi } from "@sunnyfi/sdk";
import type { Decider } from "./decide";
import { describeError, nowSeconds, say } from "./runtime";

const STEADY_AMOUNT = toUnits(1);
const MIN_AMOUNT = toUnits("0.1");
const CLOSE_MARGIN_SECONDS = 30;
const MAX_PER_TICK = 3;
const DAY_SECONDS = 86_400;

const activeOwners = (index: ChainIndex, agent: string): string[] => {
  const latest = new Map<string, boolean>();
  for (const { event } of index.events()) {
    if (event.name === "MandateSet" && event.data.agent === agent)
      latest.set(event.data.owner, true);
    if (event.name === "MandateRevokedEvent" && event.data.agent === agent)
      latest.set(event.data.owner, false);
  }
  return [...latest].flatMap(([owner, active]) => (active ? [owner] : []));
};

const alreadyPredicted = (index: ChainIndex, agent: string): Set<string> =>
  new Set(
    index
      .events()
      .flatMap(({ event }) =>
        event.name === "Predicted" && event.data.agent === agent
          ? [`${event.data.market_id}:${event.data.owner}`]
          : [],
      ),
  );

export const createAutopilot = (
  sunny: Sunnyfi,
  index: ChainIndex,
  agent: string,
  decide: Decider,
) => {
  const viewOf = async (market: Market, now: number) => {
    const price = fromPriceUnits((await sunny.getGuardedPrice(market.asset, BigInt(now))).price);
    const hourAgo = await sunny
      .oraclePrice(market.asset, BigInt(now - 3_600))
      .catch(() => undefined);
    return {
      asset: market.asset,
      strike: fromPriceUnits(market.strike),
      price,
      priceHourAgo: hourAgo === undefined ? undefined : fromPriceUnits(hourAgo),
      minutesLeft: Math.round((Number(market.expiry) - now) / 60),
      yesPool: fromUnits(market.yes_pool),
      noPool: fromUnits(market.no_pool),
    };
  };

  return async () => {
    await index.sync();
    const now = nowSeconds();
    const done = alreadyPredicted(index, agent);
    const markets = (await sunny.getMarkets()).filter(
      (market) =>
        market.status.tag === "Open" && now < Number(market.close_at) - CLOSE_MARGIN_SECONDS,
    );
    let placed = 0;
    for (const owner of activeOwners(index, agent)) {
      const record = await sunny.getMandate(owner, agent);
      if (!record || record.revoked || Number(record.mandate.expires_at) <= now) continue;
      const spentToday = now >= Number(record.day_start) + DAY_SECONDS ? 0n : record.spent_today;
      let budget = record.mandate.max_per_day - spentToday;
      let balance = await sunny.voucherBalance(owner);
      for (const market of markets) {
        if (placed >= MAX_PER_TICK) return;
        const key = `${market.id}:${owner}`;
        const eligible =
          record.mandate.assets.includes(market.asset) &&
          Number(market.expiry) - now >= Number(record.mandate.min_seconds_to_expiry) &&
          !done.has(key);
        const amount = [STEADY_AMOUNT, record.mandate.max_per_market, budget, balance].reduce(
          (a, b) => (a < b ? a : b),
        );
        if (!eligible || amount < MIN_AMOUNT) continue;
        try {
          const view = await viewOf(market, now);
          const decision = await decide(view);
          if (decision.side === "skip") {
            say("autopilot", `#${market.id} skip: ${decision.reasoning}`);
            done.add(key);
            continue;
          }
          const commit = await sunny.commitRationale(decision.reasoning.slice(0, 900));
          const side = decision.side === "yes" ? Side.Yes : Side.No;
          const receipt = await sunny.bet(owner, market.id, side, amount, commit.value);
          say(
            "autopilot",
            `#${market.id} ${decision.side} ${fromUnits(amount)} SV for ${owner.slice(0, 6)} ${receipt.hash.slice(0, 8)}`,
          );
          done.add(key);
          budget -= amount;
          balance -= amount;
          placed += 1;
        } catch (error) {
          say("autopilot", `#${market.id} for ${owner.slice(0, 6)}: ${describeError(error)}`);
          done.add(key);
        }
      }
    }
  };
};
