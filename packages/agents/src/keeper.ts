import type { ChainIndex, Sunnyfi } from "@sunnyfi/sdk";
import { describeError, nowSeconds, say } from "./runtime";

const RESOLVE_DELAY_SECONDS = 60;
const HARVEST_EVERY_SECONDS = 600;
const MIN_COVERAGE_BPS = 11_000n;

const stakeKey = (marketId: bigint, owner: string): string => `${marketId}:${owner}`;

export const createKeeper = (sunny: Sunnyfi, index: ChainIndex) => {
  const attempted = new Set<string>();
  let lastHarvest = 0;

  const resolveExpired = async (now: number) => {
    for (const market of await sunny.getMarkets()) {
      if (market.status.tag !== "Open" || now < Number(market.expiry) + RESOLVE_DELAY_SECONDS)
        continue;
      try {
        const receipt = await sunny.resolve(market.id);
        say("sun-guard", `resolved #${market.id} ${receipt.value.tag} ${receipt.hash.slice(0, 8)}`);
      } catch (error) {
        say("sun-guard", `resolve #${market.id}: ${describeError(error)}`);
      }
    }
  };

  const claimForStakers = async () => {
    const events = index.events();
    const claimed = new Set(
      events.flatMap(({ event }) =>
        event.name === "Claimed" ? [stakeKey(event.data.market_id, event.data.owner)] : [],
      ),
    );
    const settled = new Set(
      events.flatMap(({ event }) => (event.name === "Settled" ? [event.data.market_id] : [])),
    );
    for (const { event } of events) {
      if (event.name !== "Predicted" || !settled.has(event.data.market_id)) continue;
      const key = stakeKey(event.data.market_id, event.data.owner);
      if (claimed.has(key) || attempted.has(key)) continue;
      attempted.add(key);
      try {
        const receipt = await sunny.claim(event.data.market_id, event.data.owner);
        say("sun-guard", `paid ${key} ${receipt.value} ${receipt.hash.slice(0, 8)}`);
      } catch (error) {
        say("sun-guard", `claim ${key}: ${describeError(error)}`);
      }
    }
  };

  const harvestAndWatch = async (now: number) => {
    if (now - lastHarvest < HARVEST_EVERY_SECONDS) return;
    lastHarvest = now;
    const receipt = await sunny.harvest();
    say("sun-guard", `harvested ${receipt.value} ${receipt.hash.slice(0, 8)}`);
    const solvency = await sunny.getSolvency();
    if (
      solvency.outstanding > 0n &&
      solvency.coverage_bps < MIN_COVERAGE_BPS &&
      !(await sunny.isPaused())
    ) {
      await sunny.pauseNew();
      say("sun-guard", `coverage ${solvency.coverage_bps} bps, paused new predictions`);
    }
  };

  return async () => {
    await index.sync();
    const now = nowSeconds();
    await resolveExpired(now);
    await index.sync();
    await claimForStakers();
    await harvestAndWatch(now);
  };
};
