import "server-only";
import type { Account, ArenaRepository, Mandate, MarketAsset, StakePosition } from "@sunnyfi/core";
import { fromUnits } from "@sunnyfi/sdk";
import { io } from "next/cache";
import type { MandateRecord, Position } from "@sunnyfi/sdk";
import { AUTOPILOT, sunnyfi } from "./chain";
import { loadSnapshot } from "./snapshot";

const APR_SCALE = 10_000_000;
const DEFAULT_STRATEGY = "Only XLM and BTC, max 2 per market, max 5 per day.";

const isoOf = (seconds: bigint): string => new Date(Number(seconds) * 1000).toISOString();

const toPosition = (position: Position): StakePosition => ({
  id: String(position.id),
  principal: fromUnits(position.principal),
  apy: Number(position.apr) / APR_SCALE,
  termDays: position.term_days,
  maturesAt: isoOf(position.matures_at),
  vouchers: fromUnits(position.vouchers),
  matured: Number(position.matures_at) * 1000 <= Date.now(),
  withdrawn: position.withdrawn,
});

const toMandate = (record: MandateRecord): Mandate => {
  const expired = Number(record.mandate.expires_at) * 1000 <= Date.now();
  return {
    assets: record.mandate.assets as MarketAsset[],
    maxPerMarket: fromUnits(record.mandate.max_per_market),
    maxPerDay: fromUnits(record.mandate.max_per_day),
    maxOpenMarkets: record.mandate.max_open_markets,
    minMinutesToExpiry: Number(record.mandate.min_seconds_to_expiry) / 60,
    expiresAt: isoOf(record.mandate.expires_at),
    status: record.revoked ? "revoked" : expired ? "expired" : "active",
  };
};

const strategyOf = (mandate: Mandate | undefined): string =>
  mandate
    ? `Only ${mandate.assets.join(" and ")}, max ${mandate.maxPerMarket} per market, max ${mandate.maxPerDay} per day.`
    : DEFAULT_STRATEGY;

const emptyAccount = (owner: string): Account => ({
  owner,
  usdc: 0,
  positions: [],
  principal: 0,
  apy: 0,
  termDays: 0,
  maturesAt: "",
  vouchers: 0,
  vouchersInPlay: 0,
  agentId: "sunny",
  strategy: DEFAULT_STRATEGY,
  mandate: undefined,
});

const loadAccount = async (owner: string | undefined): Promise<Account> => {
  if (!owner) return emptyAccount("");
  await io();
  const [snapshot, positions, vouchers, usdc, record] = await Promise.all([
    loadSnapshot(),
    sunnyfi.getPositions(owner),
    sunnyfi.voucherBalance(owner),
    sunnyfi.usdcBalance(owner),
    sunnyfi.getMandate(owner, AUTOPILOT),
  ]);
  const stakes = positions.map(toPosition);
  const open = stakes.filter((position) => !position.withdrawn);
  const live = new Set(
    snapshot.markets
      .filter((market) => market.status === "open" || market.status === "closing")
      .map((market) => market.id),
  );
  const inPlay = snapshot.predictions
    .filter((prediction) => prediction.owner === owner && live.has(prediction.marketId))
    .reduce((sum, prediction) => sum + prediction.vouchers, 0);
  const first = open[0];
  const mandate = record ? toMandate(record) : undefined;
  return {
    ...emptyAccount(owner),
    usdc: fromUnits(usdc),
    positions: stakes,
    principal: open.reduce((sum, position) => sum + position.principal, 0),
    apy: first?.apy ?? 0,
    termDays: first?.termDays ?? 0,
    maturesAt: first?.maturesAt ?? "",
    vouchers: fromUnits(vouchers) + inPlay,
    vouchersInPlay: inPlay,
    strategy: strategyOf(mandate),
    mandate,
  };
};

export const createStellarArenaRepository = (): ArenaRepository => ({
  listMarkets: async () => (await loadSnapshot()).markets,
  getMarket: async (id) => (await loadSnapshot()).markets.find((market) => market.id === id),
  listPredictions: async (marketId) =>
    (await loadSnapshot()).predictions.filter((prediction) => prediction.marketId === marketId),
  listRecentPredictions: async () => (await loadSnapshot()).predictions.slice(0, 60),
  listAgents: async () => (await loadSnapshot()).agents,
  getSolvency: async () => (await loadSnapshot()).solvency,
  listActivity: async (owner) =>
    owner
      ? (await loadSnapshot()).activity
          .filter((entry) => entry.owner === owner)
          .map((entry) => entry.item)
      : [],
  getAccount: loadAccount,
});
