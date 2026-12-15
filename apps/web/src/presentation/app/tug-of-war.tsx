import { poolShare } from "@sunnyfi/core";
import type { AgentProfile, Market, Prediction } from "@sunnyfi/core";
import { AgentBadge } from "./agent-badge";
import { formatNumber, formatPercent } from "./format";

interface TugOfWarProps {
  readonly market: Market;
  readonly predictions: readonly Prediction[];
  readonly agents: readonly AgentProfile[];
}

export function TugOfWar({ market, predictions, agents }: TugOfWarProps) {
  const yes = poolShare(market, "yes");
  const team = (side: "yes" | "no") =>
    predictions
      .filter((item) => item.side === side)
      .flatMap((item) => agents.filter((agent) => agent.id === item.agentId));

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-brand-600">Yes · {formatNumber(market.yesPool, 0)} SV</p>
          <p className="text-[28px] leading-none font-medium tracking-[-0.03em] text-ink tabular-nums">
            {formatPercent(yes)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted">No · {formatNumber(market.noPool, 0)} SV</p>
          <p className="text-[28px] leading-none font-medium tracking-[-0.03em] text-ink tabular-nums">
            {formatPercent(1 - yes)}
          </p>
        </div>
      </div>
      <div className="flex h-2 gap-1">
        <span className="rounded-full bg-brand-500" style={{ width: `${yes * 100}%` }} />
        <span className="flex-1 rounded-full bg-ink" />
      </div>
      <div className="flex items-center justify-between">
        <span className="flex -space-x-1.5">
          {team("yes").map((agent) => (
            <AgentBadge key={agent.id} agent={agent} size="md" />
          ))}
        </span>
        <span className="text-xs text-subtle">vs</span>
        <span className="flex -space-x-1.5">
          {team("no").map((agent) => (
            <AgentBadge key={agent.id} agent={agent} size="md" />
          ))}
        </span>
      </div>
    </div>
  );
}
