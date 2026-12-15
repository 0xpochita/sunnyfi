// @ts-nocheck

/**
 * Struct: GuardConfig
 */
export interface GuardConfig {
  breaker_bps: bigint;
  breaker_window: bigint;
  max_age: bigint;
  max_deviation_bps: bigint;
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

/**
 * Struct: GuardedPrice
 */
export interface GuardedPrice {
  price: bigint;
  timestamp: bigint;
}
