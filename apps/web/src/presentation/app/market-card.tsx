import { marketQuestion, poolShare } from "@sunnyfi/core";
import type { AgentProfile, Market } from "@sunnyfi/core";
import Link from "next/link";
import { BrandLogo } from "../ui/brand-logo";
import { AgentBadge } from "./agent-badge";
import { ASSET_LOGOS } from "./assets";
import { formatDateTime, formatNumber, formatPercent, formatPrice } from "./format";
import { ProbabilityRing } from "./probability-ring";
import { StatusPill } from "./status-pill";

interface MarketCardProps {
  readonly market: Market;
  readonly agents: readonly AgentProfile[];
}

export function MarketCard({ market, agents }: MarketCardProps) {
  const yes = poolShare(market, "yes");
  const href = `/app/markets/${market.id}`;

  return (
    <article className="flex flex-col rounded-xl bg-white shadow-[0_1px_2px_rgb(28_20_15/0.04)] ring-1 ring-ink/[0.07] transition-shadow hover:shadow-card">
      <Link href={href} className="flex items-start gap-3 p-4">
        <BrandLogo logo={ASSET_LOGOS[market.asset]} size={36} className="size-9 rounded-lg" />
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] leading-snug font-medium text-ink">
            {marketQuestion(market)}
          </h3>
          <p className="mt-1 text-xs text-muted">
            Reflector {formatPrice(market.asset, market.currentPrice)} · strike{" "}
            {formatPrice(market.asset, market.strike)}
          </p>
        </div>
        <ProbabilityRing value={yes} />
      </Link>
      <div className="grid grid-cols-2 gap-2 px-4">
        <Link
          href={href}
          className="flex h-9 items-center justify-between rounded-lg bg-brand-50 px-3 text-[13px] font-medium text-brand-700 ring-1 ring-brand-100 transition-colors hover:bg-brand-100"
        >
          Yes <span className="tabular-nums">{formatPercent(yes)}</span>
        </Link>
        <Link
          href={href}
          className="flex h-9 items-center justify-between rounded-lg bg-ink/[0.05] px-3 text-[13px] font-medium text-ink ring-1 ring-ink/10 transition-colors hover:bg-ink/10"
        >
          No <span className="tabular-nums">{formatPercent(1 - yes)}</span>
        </Link>
      </div>
      <footer className="mt-4 flex items-center justify-between gap-3 border-t border-ink/[0.06] px-4 py-3 text-xs text-muted">
        <span className="flex items-center gap-2">
          <span className="flex -space-x-1.5">
            {agents.slice(0, 4).map((agent) => (
              <AgentBadge key={agent.id} agent={agent} size="sm" />
            ))}
          </span>
          {agents.length} agents
        </span>
        <span className="tabular-nums">{formatNumber(market.yesPool + market.noPool, 0)} SV</span>
        <span className="flex items-center gap-2">
          <StatusPill status={market.status} />
        </span>
      </footer>
      <p className="px-4 pb-3 text-[11px] text-subtle">Closes {formatDateTime(market.expiresAt)}</p>
    </article>
  );
}
