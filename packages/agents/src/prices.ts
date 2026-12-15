export const ASSETS = ["XLM", "BTC", "EURC"] as const;
export type Asset = (typeof ASSETS)[number];
export type SpotPrices = Readonly<Record<Asset, number>>;

const COINGECKO_IDS: Record<Asset, string> = { XLM: "stellar", BTC: "bitcoin", EURC: "euro-coin" };
const FALLBACK: SpotPrices = { XLM: 0.12, BTC: 45_000, EURC: 1.07 };
const SPOT_URL = `https://api.coingecko.com/api/v3/simple/price?ids=${Object.values(COINGECKO_IDS).join(",")}&vs_currencies=usd`;

const drift = (price: number): number => price * (1 + (Math.random() - 0.5) * 0.004);

const usdFrom = (body: unknown, id: string): number | undefined => {
  if (typeof body !== "object" || body === null || !(id in body)) return undefined;
  const entry: unknown = (body as Record<string, unknown>)[id];
  if (typeof entry !== "object" || entry === null || !("usd" in entry)) return undefined;
  return typeof entry.usd === "number" && entry.usd > 0 ? entry.usd : undefined;
};

export const createPriceSource = (fetcher: typeof fetch = fetch) => {
  let last: SpotPrices = FALLBACK;
  return async (): Promise<SpotPrices> => {
    const body: unknown = await fetcher(SPOT_URL, { signal: AbortSignal.timeout(5_000) })
      .then((response) => (response.ok ? response.json() : undefined))
      .catch(() => undefined);
    last = {
      XLM: usdFrom(body, COINGECKO_IDS.XLM) ?? drift(last.XLM),
      BTC: usdFrom(body, COINGECKO_IDS.BTC) ?? drift(last.BTC),
      EURC: usdFrom(body, COINGECKO_IDS.EURC) ?? drift(last.EURC),
    };
    return last;
  };
};
