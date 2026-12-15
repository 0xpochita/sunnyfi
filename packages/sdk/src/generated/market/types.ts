// @ts-nocheck
import type { Address } from "@stellar/stellar-sdk";

/**
 * Struct: Stake
 */
export interface Stake {
  no: bigint;
  yes: bigint;
}

/**
 * Struct: Market
 */
export interface Market {
  asset: string;
  bond: bigint;
  close_at: bigint;
  creator: string;
  expiry: bigint;
  fee: bigint;
  id: bigint;
  no_pool: bigint;
  settle_price: bigint;
  status: Status;
  strike: bigint;
  yes_pool: bigint;
}

/**
 * Union: Status
 */
export type Status =
  | { tag: "Open"; values: void }
  | { tag: "Resolved"; values: readonly [Side] }
  | { tag: "Void"; values: void };

/**
 * Event: Claimed
 */
export interface ClaimedEvent {
  name: "Claimed";
  data: {
    market_id: bigint;
    owner: string;
    payout?: bigint;
  };
}

/**
 * Event: Settled
 */
export interface SettledEvent {
  name: "Settled";
  data: {
    market_id: bigint;
    status?: Status;
    price?: bigint;
    fee?: bigint;
  };
}

/**
 * Event: Proposed
 */
export interface ProposedEvent {
  name: "Proposed";
  data: {
    market_id: bigint;
    creator?: string;
    asset?: string;
    strike?: bigint;
    expiry?: bigint;
  };
}

/**
 * Event: Predicted
 */
export interface PredictedEvent {
  name: "Predicted";
  data: {
    market_id: bigint;
    owner: string;
    agent?: string | null;
    side?: Side;
    amount?: bigint;
  };
}

/**
 * Struct: MarketConfig
 */
export interface MarketConfig {
  bond: bigint;
  close_before: bigint;
  fee_bps: bigint;
  max_duration: bigint;
  max_open: number;
  min_duration: bigint;
  resolve_delay: bigint;
  strike_band_bps: bigint;
  void_after: bigint;
}

/**
 * Enum: Side
 */
export enum Side {
  /**
   * Enum Case: No
   */
  No = 0,
  /**
   * Enum Case: Yes
   */
  Yes = 1,
}

/**
 * Error Enum: Error
 */
export const Error = {
  1: { message: "EarlyWithdrawal" },
  2: { message: "InsufficientVouchers" },
  3: { message: "CoverageTooLow" },
  4: { message: "StalePrice" },
  5: { message: "PriceDeviation" },
  6: { message: "CircuitBreaker" },
  7: { message: "MandateExceeded" },
  8: { message: "MandateRevoked" },
  9: { message: "BettingClosed" },
  10: { message: "AssetNotInMandate" },
  11: { message: "MissingRationale" },
  12: { message: "AgentNotAllowed" },
  13: { message: "MarketNotResolvable" },
  100: { message: "Unauthorized" },
  101: { message: "InvalidAmount" },
  102: { message: "NotFound" },
  103: { message: "InvalidTerm" },
  104: { message: "NotMatured" },
  105: { message: "Paused" },
  106: { message: "NoPrice" },
  107: { message: "TooEarly" },
  108: { message: "NothingToClaim" },
  109: { message: "TransferRestricted" },
  110: { message: "FaucetCooldown" },
  111: { message: "InvalidMandate" },
  112: { message: "NotLinked" },
  113: { message: "AlreadyClosed" },
  114: { message: "InvalidRationale" },
};
export type ContractEvent = ClaimedEvent | SettledEvent | ProposedEvent | PredictedEvent;
