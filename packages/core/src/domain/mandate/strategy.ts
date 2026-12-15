import type { MarketAsset } from "../arena/arena";

export interface MandateDraft {
  readonly assets: readonly MarketAsset[];
  readonly maxPerMarket: number;
  readonly maxPerDay: number;
  readonly maxOpenMarkets: number;
  readonly minMinutesToExpiry: number;
  readonly validDays: number;
}

export const DEFAULT_DRAFT: MandateDraft = {
  assets: ["XLM", "BTC", "EURC"],
  maxPerMarket: 1,
  maxPerDay: 3,
  maxOpenMarkets: 3,
  minMinutesToExpiry: 10,
  validDays: 30,
};

const ASSET_WORDS: Record<MarketAsset, RegExp> = {
  XLM: /\b(xlm|stellar|lumens?)\b/i,
  BTC: /\b(btc|bitcoin)\b/i,
  EURC: /\b(eurc|euro)\b/i,
};

const NUMBER = String.raw`(\d+(?:\.\d+)?)`;

const firstNumber = (text: string, patterns: readonly string[]): number | undefined => {
  for (const pattern of patterns) {
    const match = new RegExp(pattern, "i").exec(text);
    if (match?.[1] !== undefined) return Number(match[1]);
  }
  return undefined;
};

const assetsIn = (text: string): readonly MarketAsset[] => {
  const found = (Object.keys(ASSET_WORDS) as MarketAsset[]).filter((asset) =>
    ASSET_WORDS[asset].test(text),
  );
  return found.length > 0 ? found : DEFAULT_DRAFT.assets;
};

const minutesToExpiry = (text: string): number | undefined => {
  const hours = firstNumber(text, [`${NUMBER}\\s*(?:h|hours?)\\s*(?:before|to|left)`]);
  if (hours !== undefined) return hours * 60;
  return firstNumber(text, [`${NUMBER}\\s*(?:m|min|minutes?)\\s*(?:before|to|left)`]);
};

export const parseStrategy = (text: string): MandateDraft => {
  const maxPerMarket =
    firstNumber(text, [
      `${NUMBER}\\s*(?:sv|vouchers?)?\\s*(?:per|a|each)\\s*(?:market|arena|prediction)`,
      `max(?:imum)?\\s*${NUMBER}\\s*(?:sv|vouchers?)?\\s*(?:per|a|each)?\\s*(?:market|arena)?`,
    ]) ?? DEFAULT_DRAFT.maxPerMarket;
  const maxPerDay =
    firstNumber(text, [`${NUMBER}\\s*(?:sv|vouchers?)?\\s*(?:per|a|each)\\s*day`]) ??
    Math.max(DEFAULT_DRAFT.maxPerDay, maxPerMarket);
  return {
    assets: assetsIn(text),
    maxPerMarket,
    maxPerDay: Math.max(maxPerDay, maxPerMarket),
    maxOpenMarkets:
      firstNumber(text, [
        `${NUMBER}\\s*(?:open\\s*)?(?:markets|arenas)\\s*at\\s*once`,
        `${NUMBER}\\s*open`,
      ]) ?? DEFAULT_DRAFT.maxOpenMarkets,
    minMinutesToExpiry: minutesToExpiry(text) ?? DEFAULT_DRAFT.minMinutesToExpiry,
    validDays: firstNumber(text, [`for\\s*${NUMBER}\\s*days`]) ?? DEFAULT_DRAFT.validDays,
  };
};

export const clampDraft = (draft: MandateDraft, voucherBalance: number): MandateDraft => {
  const maxPerDay = Math.min(draft.maxPerDay, voucherBalance);
  return { ...draft, maxPerDay, maxPerMarket: Math.min(draft.maxPerMarket, maxPerDay) };
};

const list = (items: readonly string[]): string =>
  items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

export const describeDraft = (draft: MandateDraft): string =>
  [
    `Only ${list(draft.assets)}.`,
    `At most ${draft.maxPerMarket} SV per arena and ${draft.maxPerDay} SV per day.`,
    `No more than ${draft.maxOpenMarkets} open arenas at once.`,
    `Never within ${draft.minMinutesToExpiry} minutes of expiry.`,
    `Expires in ${draft.validDays} days. Revoke any time.`,
  ].join(" ");
