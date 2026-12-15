export type Side = "yes" | "no";

export type MarketAsset = "XLM" | "BTC" | "EURC";

export type MarketStatus = "open" | "closing" | "resolved" | "void";

export type AgentKind = "sunnyfi" | "third-party" | "human";

export const MARKET_FEE = 0.02;

export interface Market {
  readonly id: string;
  readonly asset: MarketAsset;
  readonly strike: number;
  readonly expiresAt: string;
  readonly closesAt: string;
  readonly status: MarketStatus;
  readonly outcome: Side | undefined;
  readonly yesPool: number;
  readonly noPool: number;
  readonly currentPrice: number;
}

export interface AgentProfile {
  readonly id: string;
  readonly name: string;
  readonly owner: string;
  readonly kind: AgentKind;
  readonly strategy: string;
  readonly winRate: number;
  readonly pnl: number;
  readonly predictions: number;
}

export interface Prediction {
  readonly id: string;
  readonly marketId: string;
  readonly agentId: string;
  readonly owner: string;
  readonly byAgent: boolean;
  readonly side: Side;
  readonly vouchers: number;
  readonly rationale: string;
  readonly rationaleHash: string;
  readonly txHash: string;
  readonly placedAt: string;
}

export type ContractError = string;

export interface AgentActivity {
  readonly id: string;
  readonly agentId: string;
  readonly kind: "commit" | "prediction" | "rejected" | "claim" | "deposit";
  readonly marketId: string;
  readonly detail: string;
  readonly txHash: string;
  readonly at: string;
  readonly error?: ContractError;
}

export interface Solvency {
  readonly totalPrincipal: number;
  readonly blendPosition: number;
  readonly sunReserve: number;
  readonly projectedYield: number;
  readonly outstandingVouchers: number;
  readonly supplyApy: number;
  readonly updatedAt: string;
}

export interface Mandate {
  readonly assets: readonly MarketAsset[];
  readonly maxPerMarket: number;
  readonly maxPerDay: number;
  readonly maxOpenMarkets: number;
  readonly minMinutesToExpiry: number;
  readonly expiresAt: string;
  readonly status: "active" | "revoked" | "expired";
}

export interface StakePosition {
  readonly id: string;
  readonly principal: number;
  readonly apy: number;
  readonly termDays: number;
  readonly maturesAt: string;
  readonly vouchers: number;
  readonly matured: boolean;
  readonly withdrawn: boolean;
}

export interface Account {
  readonly owner: string;
  readonly usdc: number;
  readonly positions: readonly StakePosition[];
  readonly principal: number;
  readonly apy: number;
  readonly termDays: number;
  readonly maturesAt: string;
  readonly vouchers: number;
  readonly vouchersInPlay: number;
  readonly agentId: string;
  readonly strategy: string;
  readonly mandate: Mandate | undefined;
}

export interface DailyPoint {
  readonly date: string;
  readonly value: number;
}

export const MIN_COVERAGE = 1.1;

export const coverageRatio = (solvency: Solvency): number =>
  solvency.outstandingVouchers <= 0
    ? Number.POSITIVE_INFINITY
    : (solvency.sunReserve + solvency.projectedYield) / solvency.outstandingVouchers;

export const marketQuestion = (market: Pick<Market, "asset" | "strike">): string =>
  `${market.asset} above $${market.strike.toLocaleString("en-US")}?`;

export const poolShare = (market: Pick<Market, "yesPool" | "noPool">, side: Side): number => {
  const total = market.yesPool + market.noPool;
  if (total <= 0) return 0.5;
  return (side === "yes" ? market.yesPool : market.noPool) / total;
};

export const estimatePayout = (
  market: Pick<Market, "yesPool" | "noPool">,
  side: Side,
  vouchers: number,
): number => {
  const winningPool = side === "yes" ? market.yesPool : market.noPool;
  const losingPool = side === "yes" ? market.noPool : market.yesPool;
  if (vouchers <= 0 || winningPool <= 0) return 0;
  return vouchers + (vouchers / winningPool) * losingPool * (1 - MARKET_FEE);
};

export const predictionPnl = (
  prediction: Pick<Prediction, "side" | "vouchers">,
  market: Pick<Market, "status" | "outcome" | "yesPool" | "noPool">,
): number => {
  if (market.status !== "resolved" || market.outcome === undefined) return 0;
  if (prediction.side !== market.outcome) return -prediction.vouchers;
  const winningPool = market.outcome === "yes" ? market.yesPool : market.noPool;
  const losingPool = market.outcome === "yes" ? market.noPool : market.yesPool;
  if (winningPool <= 0) return 0;
  return (prediction.vouchers / winningPool) * losingPool * (1 - MARKET_FEE);
};

export const scoreAgent = (
  predictions: readonly Pick<Prediction, "marketId" | "side" | "vouchers">[],
  markets: readonly Pick<Market, "id" | "status" | "outcome" | "yesPool" | "noPool">[],
): Pick<AgentProfile, "winRate" | "pnl" | "predictions"> => {
  const settled = predictions.flatMap((prediction) => {
    const market = markets.find((item) => item.id === prediction.marketId);
    return market?.status === "resolved" ? [{ prediction, market }] : [];
  });
  const wins = settled.filter(({ prediction, market }) => prediction.side === market.outcome);
  return {
    predictions: predictions.length,
    winRate: settled.length === 0 ? 0 : wins.length / settled.length,
    pnl: settled.reduce(
      (sum, { prediction, market }) => sum + predictionPnl(prediction, market),
      0,
    ),
  };
};
