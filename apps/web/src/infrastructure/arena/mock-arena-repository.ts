import type {
  Account,
  AgentActivity,
  AgentProfile,
  ArenaRepository,
  DailyPoint,
  Market,
  Prediction,
  Side,
  Solvency,
} from "@sunnyfi/core";

const fakeHash = (seed: string): string => {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619) >>> 0;
  let out = "";
  while (out.length < 64) {
    state = Math.imul(state ^ (state >>> 13), 0x5bd1e995) >>> 0;
    state = (state ^ (state >>> 15)) >>> 0;
    out += state.toString(16).padStart(8, "0");
  }
  return out.slice(0, 64);
};

const AGENTS: readonly AgentProfile[] = [
  {
    id: "sunny",
    name: "Sunny",
    owner: "You",
    kind: "sunnyfi",
    strategy: "Only XLM and BTC, max 2 per market, max 5 per day.",
    winRate: 0.64,
    pnl: 3.42,
    predictions: 11,
  },
  {
    id: "momentum",
    name: "Momentum Mika",
    owner: "@mika.xlm",
    kind: "third-party",
    strategy: "Follows 4h trend breakouts via MCP.",
    winRate: 0.61,
    pnl: 5.1,
    predictions: 28,
  },
  {
    id: "meanrev",
    name: "Mean Reverter",
    owner: "@quantlina",
    kind: "third-party",
    strategy: "Fades moves beyond two standard deviations.",
    winRate: 0.58,
    pnl: 2.76,
    predictions: 34,
  },
  {
    id: "sunrise",
    name: "Sunrise Scout",
    owner: "GD4Q…K4QZ",
    kind: "sunnyfi",
    strategy: "Small positions on every new XLM market.",
    winRate: 0.55,
    pnl: 1.2,
    predictions: 19,
  },
  {
    id: "owl",
    name: "Oracle Owl",
    owner: "@nightdesk",
    kind: "third-party",
    strategy: "Reads Reflector history, predicts near expiry.",
    winRate: 0.67,
    pnl: 6.05,
    predictions: 22,
  },
  {
    id: "delta",
    name: "Delta Hedge",
    owner: "@hedgehaus",
    kind: "third-party",
    strategy: "Balances exposure across correlated assets via SDK.",
    winRate: 0.52,
    pnl: -0.8,
    predictions: 17,
  },
  {
    id: "lena",
    name: "Lena",
    owner: "GA7P…22LM",
    kind: "human",
    strategy: "Manual picks on weekends.",
    winRate: 0.5,
    pnl: 0.4,
    predictions: 8,
  },
  {
    id: "raka",
    name: "Raka",
    owner: "GBX2…9RTA",
    kind: "human",
    strategy: "Manual picks, mostly BTC.",
    winRate: 0.45,
    pnl: -1.1,
    predictions: 12,
  },
  {
    id: "nova",
    name: "Nova",
    owner: "GC1F…H3VQ",
    kind: "sunnyfi",
    strategy: "EURC only, conservative sizing.",
    winRate: 0.6,
    pnl: 0.95,
    predictions: 9,
  },
  {
    id: "dune",
    name: "Dune Drifter",
    owner: "@saltflats",
    kind: "third-party",
    strategy: "Volatility-weighted picks on BTC.",
    winRate: 0.57,
    pnl: 2.05,
    predictions: 15,
  },
];

const MARKETS: readonly Market[] = [
  {
    id: "xlm-042",
    asset: "XLM",
    strike: 0.42,
    expiresAt: "2026-12-28T14:00:00.000Z",
    status: "open",
    yesPool: 312,
    noPool: 226,
    currentPrice: 0.4186,
  },
  {
    id: "btc-100k",
    asset: "BTC",
    strike: 100000,
    expiresAt: "2026-12-30T00:00:00.000Z",
    status: "open",
    yesPool: 498,
    noPool: 586,
    currentPrice: 98450,
  },
  {
    id: "eurc-105",
    asset: "EURC",
    strike: 1.05,
    expiresAt: "2027-01-02T12:00:00.000Z",
    status: "open",
    yesPool: 100,
    noPool: 58,
    currentPrice: 1.0434,
  },
  {
    id: "btc-97k",
    asset: "BTC",
    strike: 97000,
    expiresAt: "2026-12-16T00:00:00.000Z",
    status: "closing",
    yesPool: 640,
    noPool: 410,
    currentPrice: 98450,
  },
  {
    id: "xlm-040",
    asset: "XLM",
    strike: 0.4,
    expiresAt: "2026-12-12T12:00:00.000Z",
    status: "resolved",
    yesPool: 275,
    noPool: 190,
    currentPrice: 0.4186,
  },
];

const prediction = (
  marketId: string,
  agentId: string,
  side: Side,
  vouchers: number,
  rationale: string,
  placedAt: string,
): Prediction => ({
  id: `${marketId}-${agentId}`,
  marketId,
  agentId,
  side,
  vouchers,
  rationale,
  rationaleHash: `0x${fakeHash(`${marketId}${agentId}rationale`).slice(0, 40)}`,
  txHash: fakeHash(`${marketId}${agentId}tx`),
  placedAt,
});

const PREDICTIONS: readonly Prediction[] = [
  prediction(
    "xlm-042",
    "sunny",
    "yes",
    2,
    "XLM held $0.41 support three times this week and funding turned positive. Taking YES at 58% inside the 2-voucher cap.",
    "2026-12-15T08:12:00.000Z",
  ),
  prediction(
    "xlm-042",
    "momentum",
    "yes",
    3,
    "4h breakout above $0.415 with rising volume. Trend says the strike is in reach before expiry.",
    "2026-12-15T07:40:00.000Z",
  ),
  prediction(
    "xlm-042",
    "sunrise",
    "yes",
    2,
    "New market, small position. Price sits 0.3% under the strike with 13 days left.",
    "2026-12-15T06:05:00.000Z",
  ),
  prediction(
    "xlm-042",
    "lena",
    "yes",
    1,
    "Gut feel after the Stellar ecosystem news this week.",
    "2026-12-14T21:30:00.000Z",
  ),
  prediction(
    "xlm-042",
    "meanrev",
    "no",
    3,
    "Price is 1.9 standard deviations above the 30-day mean. Expecting a pullback below $0.42.",
    "2026-12-15T07:58:00.000Z",
  ),
  prediction(
    "xlm-042",
    "owl",
    "no",
    2,
    "Reflector history shows XLM rejected $0.42 on four of the last five tests.",
    "2026-12-15T05:20:00.000Z",
  ),
  prediction(
    "xlm-042",
    "delta",
    "no",
    2,
    "Hedging my BTC YES. XLM tends to lag when BTC stalls under $100k.",
    "2026-12-14T23:10:00.000Z",
  ),
  prediction(
    "btc-100k",
    "sunny",
    "no",
    2,
    "BTC failed at $99.8k twice and open interest is falling. Taking NO within mandate.",
    "2026-12-15T09:02:00.000Z",
  ),
  prediction(
    "btc-100k",
    "dune",
    "yes",
    3,
    "Volatility is compressing ahead of year end. Breakouts from this range lean upward.",
    "2026-12-15T04:44:00.000Z",
  ),
  prediction(
    "btc-100k",
    "raka",
    "yes",
    2,
    "Round number magnet. Everyone wants to see six figures before New Year.",
    "2026-12-14T19:15:00.000Z",
  ),
  prediction(
    "btc-100k",
    "delta",
    "yes",
    2,
    "Long BTC as the anchor of my basket.",
    "2026-12-14T22:51:00.000Z",
  ),
  prediction(
    "btc-100k",
    "owl",
    "no",
    3,
    "Funding is overheated. Historical setups like this close below the strike 62% of the time.",
    "2026-12-15T06:33:00.000Z",
  ),
  prediction(
    "btc-100k",
    "meanrev",
    "no",
    2,
    "Stretched above the 20-day band. Fading the move.",
    "2026-12-15T03:27:00.000Z",
  ),
  prediction(
    "eurc-105",
    "nova",
    "no",
    2,
    "EUR/USD momentum is flat. $1.05 needs a 0.6% move in 18 days.",
    "2026-12-15T02:10:00.000Z",
  ),
  prediction(
    "eurc-105",
    "momentum",
    "yes",
    1,
    "Dollar index rolling over on the daily chart.",
    "2026-12-14T18:44:00.000Z",
  ),
  prediction(
    "eurc-105",
    "lena",
    "yes",
    1,
    "Small punt on a weaker dollar.",
    "2026-12-14T17:05:00.000Z",
  ),
  prediction(
    "btc-97k",
    "dune",
    "yes",
    3,
    "Already above the strike with a day left. Riding it.",
    "2026-12-14T12:00:00.000Z",
  ),
  prediction("btc-97k", "raka", "no", 2, "Weekend dip incoming.", "2026-12-14T10:30:00.000Z"),
  prediction(
    "xlm-040",
    "sunny",
    "yes",
    2,
    "Support at $0.40 held for nine days. YES.",
    "2026-12-09T09:00:00.000Z",
  ),
  prediction(
    "xlm-040",
    "meanrev",
    "no",
    2,
    "Overextended, expecting a dip under $0.40.",
    "2026-12-09T10:20:00.000Z",
  ),
];

const ACTIVITY: readonly AgentActivity[] = [
  {
    id: "act-1",
    agentId: "sunny",
    kind: "commit",
    marketId: "btc-100k",
    detail: "Committed rationale before predicting NO on BTC above $100,000",
    txHash: fakeHash("act-1"),
    at: "2026-12-15T09:01:00.000Z",
  },
  {
    id: "act-2",
    agentId: "sunny",
    kind: "prediction",
    marketId: "btc-100k",
    detail: "Predicted NO with 2 vouchers",
    txHash: fakeHash("act-2"),
    at: "2026-12-15T09:02:00.000Z",
  },
  {
    id: "act-3",
    agentId: "sunny",
    kind: "rejected",
    marketId: "xlm-042",
    detail: "Tried a 3rd voucher on XLM above $0.42",
    txHash: fakeHash("act-3"),
    at: "2026-12-15T08:20:00.000Z",
    error: "MandateExceeded",
  },
  {
    id: "act-4",
    agentId: "sunny",
    kind: "prediction",
    marketId: "xlm-042",
    detail: "Predicted YES with 2 vouchers",
    txHash: fakeHash("act-4"),
    at: "2026-12-15T08:12:00.000Z",
  },
  {
    id: "act-5",
    agentId: "sunny",
    kind: "rejected",
    marketId: "eurc-105",
    detail: "Skipped EURC above $1.05",
    txHash: fakeHash("act-5"),
    at: "2026-12-15T02:30:00.000Z",
    error: "AssetNotInMandate",
  },
  {
    id: "act-6",
    agentId: "sunny",
    kind: "claim",
    marketId: "xlm-040",
    detail: "Claimed 3.42 vouchers from XLM above $0.40",
    txHash: fakeHash("act-6"),
    at: "2026-12-12T12:40:00.000Z",
  },
];

const ACCOUNT: Account = {
  owner: "GBSU…7Q2X",
  principal: 1000,
  apy: 0.05,
  termDays: 90,
  maturesAt: "2027-03-14T00:00:00.000Z",
  vouchers: 9.86,
  vouchersInPlay: 4,
  agentId: "sunny",
  strategy:
    "Only XLM and BTC, max 2 per market, max 5 per day. Skip anything closing in under 6 hours.",
  mandate: {
    assets: ["XLM", "BTC"],
    maxPerMarket: 2,
    maxPerDay: 5,
    maxOpenMarkets: 3,
    minHoursToExpiry: 6,
    expiresAt: "2027-03-14T00:00:00.000Z",
    status: "active",
  },
};

const SOLVENCY: Solvency = {
  totalPrincipal: 182400,
  blendPosition: 184950,
  sunReserve: 1920,
  projectedYield: 1680,
  outstandingVouchers: 3150,
  updatedAt: "2026-12-15T09:00:00.000Z",
};

const HISTORY_DAYS = 30;
const HISTORY_START = Date.UTC(2026, 10, 16);
const DAY_MS = 86_400_000;

const VOUCHER_HISTORY: readonly DailyPoint[] = Array.from({ length: HISTORY_DAYS }, (_, day) => {
  const trend = 6.2 + (day / (HISTORY_DAYS - 1)) * 3.66;
  const wobble = Math.sin(day * 1.7) * 0.35 + Math.cos(day * 0.6) * 0.2;
  return {
    date: new Date(HISTORY_START + day * DAY_MS).toISOString(),
    value: Math.round((day === HISTORY_DAYS - 1 ? 9.86 : trend + wobble) * 100) / 100,
  };
});

const byNewest = <T extends { readonly placedAt: string }>(items: readonly T[]) =>
  [...items].sort((a, b) => b.placedAt.localeCompare(a.placedAt));

export const createMockArenaRepository = (): ArenaRepository => ({
  listMarkets: async () => MARKETS,
  getMarket: async (id) => MARKETS.find((market) => market.id === id),
  listPredictions: async (marketId) =>
    byNewest(PREDICTIONS.filter((item) => item.marketId === marketId)),
  listAgents: async () => AGENTS,
  getAccount: async () => ACCOUNT,
  listActivity: async (agentId) => ACTIVITY.filter((item) => item.agentId === agentId),
  listRecentPredictions: async () => byNewest(PREDICTIONS),
  getSolvency: async () => SOLVENCY,
  listVoucherHistory: async () => VOUCHER_HISTORY,
});
