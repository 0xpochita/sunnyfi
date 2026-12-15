export const TOKEN_DECIMALS = 7;
export const PRICE_DECIMALS = 14;

const scaled = (value: string, decimals: number): bigint => {
  const [whole = "0", fraction = ""] = value.trim().split(".");
  const digits = fraction.slice(0, decimals).padEnd(decimals, "0");
  const sign = whole.startsWith("-") ? -1n : 1n;
  return (
    sign * (BigInt(whole.replace("-", "") || "0") * 10n ** BigInt(decimals) + BigInt(digits || "0"))
  );
};

const unscaled = (value: bigint, decimals: number): number => Number(value) / 10 ** decimals;

export const toUnits = (value: number | string): bigint => scaled(String(value), TOKEN_DECIMALS);
export const fromUnits = (value: bigint): number => unscaled(value, TOKEN_DECIMALS);
export const toPriceUnits = (value: number | string): bigint =>
  scaled(String(value), PRICE_DECIMALS);
export const fromPriceUnits = (value: bigint): number => unscaled(value, PRICE_DECIMALS);
