import { poolShare } from "@sunnyfi/core";
import type { Market } from "@sunnyfi/core";
import { formatPercent } from "./format";

interface PoolBarProps {
  readonly market: Pick<Market, "yesPool" | "noPool">;
  readonly showLabels?: boolean;
}

export function PoolBar({ market, showLabels = true }: PoolBarProps) {
  const yes = poolShare(market, "yes");
  return (
    <div className="min-w-24">
      {showLabels ? (
        <div className="mb-1 flex justify-between text-[11px] text-muted tabular-nums">
          <span className="text-brand-700">Yes {formatPercent(yes)}</span>
          <span>No {formatPercent(1 - yes)}</span>
        </div>
      ) : null}
      <div
        role="img"
        aria-label={`${formatPercent(yes)} yes, ${formatPercent(1 - yes)} no`}
        className="flex h-1.5 overflow-hidden rounded-full bg-ink/[0.08]"
      >
        <span className="rounded-full bg-brand-500" style={{ width: `${yes * 100}%` }} />
      </div>
    </div>
  );
}
