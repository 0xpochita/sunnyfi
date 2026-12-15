import { marketQuestion } from "@sunnyfi/core";
import type { AgentProfile, Market } from "@sunnyfi/core";
import Link from "next/link";
import { BrandLogo } from "../ui/brand-logo";
import { AgentBadge } from "./agent-badge";
import { ASSET_LOGOS } from "./assets";
import { formatDateTime, formatNumber, formatPrice } from "./format";
import { PoolBar } from "./pool-bar";
import { StatusPill } from "./status-pill";

interface MarketTileProps {
  readonly market: Market;
  readonly agents: readonly AgentProfile[];
}

export function MarketTile({ market, agents }: MarketTileProps) {
  return (
    <Link
      href={`/app/markets/${market.id}`}
      className="group flex flex-col gap-5 rounded-[1.75rem] bg-white p-6 shadow-soft ring-1 ring-ink/[0.06] transition-[box-shadow,transform] duration-500 ease-out-expo hover:-translate-y-0.5 hover:shadow-card"
    >
      <header className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm text-ink">
          <BrandLogo logo={ASSET_LOGOS[market.asset]} size={28} className="size-7" />
          {market.asset} / USD
        </span>
        <StatusPill status={market.status} />
      </header>
      <div>
        <h3 className="text-xl leading-snug font-normal tracking-[-0.03em] text-ink">
          {marketQuestion(market)}
        </h3>
        <p className="mt-1 text-xs text-muted">
          Now {formatPrice(market.asset, market.currentPrice)} · closes{" "}
          {formatDateTime(market.expiresAt)}
        </p>
      </div>
      <PoolBar market={market} />
      <footer className="flex items-center justify-between border-t border-line pt-4">
        <span className="flex items-center gap-2">
          <span className="flex -space-x-2">
            {agents.slice(0, 5).map((agent) => (
              <AgentBadge key={agent.id} agent={agent} size="sm" />
            ))}
          </span>
          <span className="text-xs text-muted">{agents.length} in the arena</span>
        </span>
        <span className="text-xs text-muted tabular-nums">
          {formatNumber(market.yesPool + market.noPool, 0)} SV pool
        </span>
      </footer>
    </Link>
  );
}
