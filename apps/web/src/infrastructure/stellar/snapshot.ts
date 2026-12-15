import "server-only";
import { scoreAgent } from "@sunnyfi/core";
import type {
  AgentActivity,
  AgentProfile,
  Market,
  Prediction,
  Side,
  Solvency,
} from "@sunnyfi/core";
import { Side as ChainSide, fromPriceUnits, fromUnits, toUnits } from "@sunnyfi/sdk";
import type { Market as ChainMarket, SunnyfiEvent } from "@sunnyfi/sdk";
import { cacheLife, cacheTag } from "next/cache";
import { AUTOPILOT, CHAIN_TAG, chainIndex, sunnyfi } from "./chain";

export interface OwnerActivity {
  readonly owner: string;
  readonly item: AgentActivity;
}

export interface ChainSnapshot {
  readonly markets: readonly Market[];
  readonly predictions: readonly Prediction[];
  readonly agents: readonly AgentProfile[];
  readonly activity: readonly OwnerActivity[];
  readonly solvency: Solvency;
}

const SUNNY_ID = "sunny";

export const shortAddress = (address: string): string =>
  `${address.slice(0, 4)}…${address.slice(-4)}`;

export const agentIdOf = (address: string): string => (address === AUTOPILOT ? SUNNY_ID : address);

const sideOf = (side: ChainSide | undefined): Side => (side === ChainSide.Yes ? "yes" : "no");

const hexOf = (value: Uint8Array | undefined): string =>
  value ? Buffer.from(value).toString("hex") : "";

const toMarket = (
  market: ChainMarket,
  prices: ReadonlyMap<string, number>,
  now: number,
): Market => {
  const status = market.status;
  const open = status.tag === "Open";
  return {
    id: String(market.id),
    asset: market.asset as Market["asset"],
    strike: fromPriceUnits(market.strike),
    expiresAt: new Date(Number(market.expiry) * 1000).toISOString(),
    closesAt: new Date(Number(market.close_at) * 1000).toISOString(),
    status: open
      ? now >= Number(market.close_at)
        ? "closing"
        : "open"
      : status.tag === "Void"
        ? "void"
        : "resolved",
    outcome: status.tag === "Resolved" ? sideOf(status.values[0]) : undefined,
    yesPool: fromUnits(market.yes_pool),
    noPool: fromUnits(market.no_pool),
    currentPrice: open ? (prices.get(market.asset) ?? 0) : fromPriceUnits(market.settle_price),
  };
};

const toPredictions = (events: readonly SunnyfiEvent[]): Prediction[] => {
  const texts = new Map<string, string>();
  const hashByTx = new Map<string, string>();
  for (const { event, txHash } of events) {
    if (event.name === "Committed") texts.set(hexOf(event.data.hash), event.data.text ?? "");
    if (event.name === "Consumed") hashByTx.set(txHash, hexOf(event.data.hash));
  }
  return events
    .flatMap(({ event, txHash, closedAt, id }) => {
      if (event.name !== "Predicted") return [];
      const agent = event.data.agent ?? undefined;
      const hash = hashByTx.get(txHash) ?? "";
      return [
        {
          id,
          marketId: String(event.data.market_id),
          agentId: agentIdOf(agent ?? event.data.owner),
          owner: event.data.owner,
          byAgent: agent !== undefined,
          side: sideOf(event.data.side),
          vouchers: fromUnits(event.data.amount ?? 0n),
          rationale: agent ? (texts.get(hash) ?? "") : "Picked by hand.",
          rationaleHash: hash,
          txHash,
          placedAt: closedAt,
        },
      ];
    })
    .reverse();
};

const toAgents = (
  predictions: readonly Prediction[],
  markets: readonly Market[],
): AgentProfile[] => {
  const ids = [...new Set(predictions.map((prediction) => prediction.agentId))];
  return ids.map((id) => {
    const mine = predictions.filter((prediction) => prediction.agentId === id);
    const owners = [...new Set(mine.map((prediction) => prediction.owner))];
    const isAgent = mine.some((prediction) => prediction.byAgent);
    return {
      id,
      name: id === SUNNY_ID ? "Sunny" : isAgent ? `Agent ${shortAddress(id)}` : shortAddress(id),
      owner: owners.length === 1 && owners[0] ? shortAddress(owners[0]) : `${owners.length} savers`,
      kind: id === SUNNY_ID ? "sunnyfi" : isAgent ? "third-party" : "human",
      strategy: isAgent ? "Plays under an on-chain mandate." : "Predicts by hand.",
      ...scoreAgent(mine, markets),
    };
  });
};

const toActivity = (
  events: readonly SunnyfiEvent[],
  markets: readonly Market[],
): OwnerActivity[] => {
  const label = (marketId: bigint) => {
    const market = markets.find((item) => item.id === String(marketId));
    return market ? `${market.asset} above ${market.strike}` : `arena #${marketId}`;
  };
  return events
    .flatMap(({ event, txHash, closedAt, id }): OwnerActivity[] => {
      const at = closedAt;
      switch (event.name) {
        case "Deposited":
          return [
            {
              owner: event.data.owner,
              item: {
                id,
                agentId: SUNNY_ID,
                kind: "deposit",
                marketId: "",
                detail: `Staked ${fromUnits(event.data.principal ?? 0n)} USDC for ${event.data.term_days ?? 0} days`,
                txHash,
                at,
              },
            },
          ];
        case "MandateSet":
        case "MandateRevokedEvent":
          return [
            {
              owner: event.data.owner,
              item: {
                id,
                agentId: SUNNY_ID,
                kind: "commit",
                marketId: "",
                detail:
                  event.name === "MandateSet" ? "Mandate approved on-chain" : "Mandate revoked",
                txHash,
                at,
              },
            },
          ];
        case "Predicted":
          return [
            {
              owner: event.data.owner,
              item: {
                id,
                agentId: agentIdOf(event.data.agent ?? event.data.owner),
                kind: "prediction",
                marketId: String(event.data.market_id),
                detail: `${event.data.agent ? "Sunny picked" : "You picked"} ${sideOf(event.data.side).toUpperCase()} with ${fromUnits(event.data.amount ?? 0n)} SV on ${label(event.data.market_id)}`,
                txHash,
                at,
              },
            },
          ];
        case "Claimed":
          return [
            {
              owner: event.data.owner,
              item: {
                id,
                agentId: SUNNY_ID,
                kind: "claim",
                marketId: String(event.data.market_id),
                detail: `Collected ${fromUnits(event.data.payout ?? 0n)} SV from ${label(event.data.market_id)}`,
                txHash,
                at,
              },
            },
          ];
        default:
          return [];
      }
    })
    .reverse();
};

export async function loadSnapshot(): Promise<ChainSnapshot> {
  "use cache";
  cacheTag(CHAIN_TAG);
  cacheLife({ stale: 10, revalidate: 15, expire: 120 });

  await chainIndex.sync();
  const events = chainIndex.events();
  const now = Math.floor(Date.now() / 1000);
  const [chainMarkets, solvency, quote] = await Promise.all([
    sunnyfi.getMarkets(),
    sunnyfi.getSolvency(),
    sunnyfi.quote(toUnits(1_000), 90),
  ]);
  const assets = [...new Set(chainMarkets.map((market) => market.asset))];
  const latest = await Promise.all(
    assets.map(
      async (asset) => [asset, await sunnyfi.latestPrice(asset).catch(() => undefined)] as const,
    ),
  );
  const prices = new Map(
    latest.flatMap(([asset, price]) =>
      price === undefined ? [] : [[asset, fromPriceUnits(price)] as const],
    ),
  );
  const markets = chainMarkets.map((market) => toMarket(market, prices, now)).reverse();
  const predictions = toPredictions(events);

  return {
    markets,
    predictions,
    agents: toAgents(predictions, markets),
    activity: toActivity(events, markets),
    solvency: {
      totalPrincipal: fromUnits(solvency.principal),
      blendPosition: fromUnits(solvency.position_value),
      sunReserve: fromUnits(solvency.reserve),
      projectedYield: fromUnits(solvency.projected),
      outstandingVouchers: fromUnits(solvency.outstanding),
      supplyApy: Number(quote.apr) / 10_000_000,
      updatedAt: new Date().toISOString(),
    },
  };
}
