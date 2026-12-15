export const CONTRACT_ERRORS = {
  1: { key: "EarlyWithdrawal", message: "This deposit has not matured yet." },
  2: { key: "InsufficientVouchers", message: "Not enough Sun Vouchers for this prediction." },
  3: {
    key: "CoverageTooLow",
    message: "Reserve coverage is below 110%, so new vouchers are paused.",
  },
  4: { key: "StalePrice", message: "The oracle price is too old to settle this arena." },
  5: { key: "PriceDeviation", message: "Price sources disagree by more than 2%." },
  6: {
    key: "CircuitBreaker",
    message: "The price moved more than 15% in an hour. Settlement waits.",
  },
  7: { key: "MandateExceeded", message: "This would go past the agent's mandate limits." },
  8: { key: "MandateRevoked", message: "The mandate for this agent is revoked or expired." },
  9: { key: "BettingClosed", message: "Predictions for this arena are closed." },
  10: { key: "AssetNotInMandate", message: "This asset is not in the agent's mandate." },
  11: {
    key: "MissingRationale",
    message: "The agent must commit its reasoning before predicting.",
  },
  12: { key: "AgentNotAllowed", message: "Agent keys can never withdraw principal." },
  13: { key: "MarketNotResolvable", message: "The oracle cannot settle this arena as proposed." },
  100: { key: "Unauthorized", message: "This account is not allowed to do that." },
  101: { key: "InvalidAmount", message: "Enter a larger amount." },
  102: { key: "NotFound", message: "Not found." },
  103: { key: "InvalidTerm", message: "Pick a 30 or 90 day term." },
  104: { key: "NotMatured", message: "Redeem opens after one of your deposits matures." },
  105: { key: "Paused", message: "Sun Guard paused new activity while it checks the oracles." },
  106: { key: "NoPrice", message: "No oracle price is available yet." },
  107: { key: "TooEarly", message: "Too early. Try again after expiry." },
  108: { key: "NothingToClaim", message: "Nothing to claim here." },
  109: { key: "TransferRestricted", message: "Sun Vouchers cannot move between users." },
  110: { key: "FaucetCooldown", message: "Test USDC is limited to once an hour." },
  111: { key: "InvalidMandate", message: "Mandate limits are invalid for your voucher balance." },
  112: { key: "NotLinked", message: "Contracts are not linked yet." },
  113: { key: "AlreadyClosed", message: "This arena is already settled." },
} as const;

export type ContractErrorCode = keyof typeof CONTRACT_ERRORS;
export type ContractErrorKey = (typeof CONTRACT_ERRORS)[ContractErrorCode]["key"];

const CONTRACT_ERROR_PATTERN = /Error\(Contract, #(\d+)\)/;

const isKnownCode = (code: number): code is ContractErrorCode => code in CONTRACT_ERRORS;

export class SunnyfiError extends Error {
  readonly code: ContractErrorCode;
  readonly key: ContractErrorKey;

  constructor(code: ContractErrorCode) {
    super(CONTRACT_ERRORS[code].message);
    this.name = "SunnyfiError";
    this.code = code;
    this.key = CONTRACT_ERRORS[code].key;
  }
}

export const contractErrorFrom = (message: string): SunnyfiError | undefined => {
  const match = CONTRACT_ERROR_PATTERN.exec(message);
  const code = match?.[1] === undefined ? Number.NaN : Number(match[1]);
  return isKnownCode(code) ? new SunnyfiError(code) : undefined;
};

export const errorFromKey = (key: string): SunnyfiError | undefined => {
  const entry = Object.entries(CONTRACT_ERRORS).find(([, value]) => value.key === key);
  const code = entry ? Number(entry[0]) : Number.NaN;
  return isKnownCode(code) ? new SunnyfiError(code) : undefined;
};
