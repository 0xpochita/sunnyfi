import { poolShare } from "@sunnyfi/core";
import type { Market } from "@sunnyfi/core";
import { formatNumber, formatPercent } from "./format";

interface PoolBarProps {
  readonly market: Pick<Market, "yesPool" | "noPool">;
  readonly size?: "sm" | "lg";
}

export function PoolBar({ market, size = "sm" }: PoolBarProps) {
  const yes = poolShare(market, "yes");
  const large = size === "lg";

  return (
    <div>
      <div className={`flex justify-between font-medium ${large ? "text-sm" : "text-[11px]"}`}>
        <span className="text-brand-600">
          YES {formatPercent(yes)}
          {large ? (
            <span className="ml-1.5 font-normal text-muted">
              {formatNumber(market.yesPool, 0)} SV
            </span>
          ) : null}
        </span>
        <span className="text-ink">
          {large ? (
            <span className="mr-1.5 font-normal text-muted">
              {formatNumber(market.noPool, 0)} SV
            </span>
          ) : null}
          NO {formatPercent(1 - yes)}
        </span>
      </div>
      <div
        role="img"
        aria-label={`${formatPercent(yes)} YES, ${formatPercent(1 - yes)} NO`}
        className={`mt-1.5 flex gap-1 ${large ? "h-2.5" : "h-1.5"}`}
      >
        <span className="rounded-full bg-brand-500" style={{ width: `${yes * 100}%` }} />
        <span className="flex-1 rounded-full bg-ink/80" />
      </div>
    </div>
  );
}
