import type { MarketAsset } from "@sunnyfi/core";

const DATE = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

const DAY = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export const formatDateTime = (iso: string) => `${DATE.format(new Date(iso))} UTC`;

export const formatDay = (iso: string) => DAY.format(new Date(iso));

export const formatNumber = (value: number, digits = 2) =>
  value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const formatSigned = (value: number) =>
  `${value >= 0 ? "+" : "−"}${formatNumber(Math.abs(value))}`;

export const formatPercent = (value: number) => `${Math.round(value * 100)}%`;

export const formatPrice = (asset: MarketAsset, value: number) =>
  `$${value.toLocaleString("en-US", { maximumFractionDigits: asset === "BTC" ? 0 : 4 })}`;

export const shortHash = (hash: string) => `${hash.slice(0, 6)}…${hash.slice(-4)}`;

export const explorerTxUrl = (hash: string) => `https://stellar.expert/explorer/testnet/tx/${hash}`;
