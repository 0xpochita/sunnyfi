import type { MarketAsset } from "@sunnyfi/core";
import type { Logo } from "../ui/brand-logo";

export const ASSET_LOGOS: Record<MarketAsset, Logo> = {
  XLM: { name: "XLM", src: "/logos/xlm.png" },
  BTC: { name: "Bitcoin", src: "/logos/btc.png" },
  EURC: { name: "EURC", src: "/logos/eurc.png" },
};
