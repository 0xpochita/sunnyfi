export type Side = "yes" | "no";

export type MarketAsset = "XLM" | "BTC" | "EURC";

export type MarketStatus = "open" | "closing" | "resolved";

export type AgentKind = "sunnyfi" | "third-party" | "human";

export const MARKET_FEE = 0.02;

export interface Market {
  readonly id: string;
  readonly asset: MarketAsset;
  readonly strike: number;
  readonly expiresAt: string;
  readonly status: MarketStatus;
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
  readonly side: Side;
  readonly vouchers: number;
  readonly rationale: string;
  readonly rationaleHash: string;
  readonly txHash: string;
  readonly placedAt: string;
}

export type ContractError =
  | "MandateExceeded"
  | "AssetNotInMandate"
  | "MissingRationale"
  | "BettingClosed"
  | "AgentNotAllowed"
  | "StalePrice";

export interface AgentActivity {
  readonly id: string;
  readonly agentId: string;
  readonly kind: "commit" | "prediction" | "rejected" | "claim";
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
  readonly updatedAt: string;
}

export interface Mandate {
  readonly assets: readonly MarketAsset[];
  readonly maxPerMarket: number;
  readonly maxPerDay: number;
  readonly maxOpenMarkets: number;
  readonly minHoursToExpiry: number;
  readonly expiresAt: string;
  readonly status: "active" | "revoked";
}

export interface Account {
  readonly owner: string;
  readonly principal: number;
  readonly apy: number;
  readonly termDays: number;
  readonly maturesAt: string;
  readonly vouchers: number;
  readonly vouchersInPlay: number;
  readonly agentId: string;
  readonly strategy: string;
  readonly mandate: Mandate;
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
