import { estimatePayout, marketQuestion } from "@sunnyfi/core";
import type { Market, Prediction } from "@sunnyfi/core";
import Link from "next/link";
import { BrandLogo } from "../ui/brand-logo";
import { ASSET_LOGOS } from "./assets";
import { formatDateTime, formatNumber } from "./format";
import { SidePill } from "./side-pill";

export interface Position {
  readonly prediction: Prediction;
  readonly market: Market;
}

interface PositionListProps {
  readonly positions: readonly Position[];
}

export function PositionList({ positions }: PositionListProps) {
  return (
    <ul className="divide-y divide-line">
      {positions.map(({ prediction, market }) => (
        <li key={prediction.id}>
          <Link
            href={`/app/markets/${market.id}`}
            className="-mx-2 flex items-center gap-3 rounded-2xl px-2 py-3 transition-colors hover:bg-surface"
          >
            <BrandLogo logo={ASSET_LOGOS[market.asset]} size={36} className="size-9" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-ink">{marketQuestion(market)}</p>
              <p className="text-xs text-muted">Closes {formatDateTime(market.expiresAt)}</p>
            </div>
            <SidePill side={prediction.side} />
            <div className="w-24 text-right">
              <p className="text-sm text-ink tabular-nums">{prediction.vouchers} SV</p>
              <p className="text-[11px] text-emerald-600 tabular-nums">
                → {formatNumber(estimatePayout(market, prediction.side, prediction.vouchers))}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
