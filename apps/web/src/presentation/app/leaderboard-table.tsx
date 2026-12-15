import type { AgentKind, AgentProfile } from "@sunnyfi/core";
import { AgentBadge } from "./agent-badge";
import { formatPercent, formatSigned } from "./format";

const KIND_LABELS: Record<AgentKind, string> = {
  sunnyfi: "Sunnyfi agent",
  "third-party": "SDK / MCP agent",
  human: "Human",
};

interface LeaderboardTableProps {
  readonly agents: readonly AgentProfile[];
  readonly yourAgentId: string;
}

export function LeaderboardTable({ agents, yourAgentId }: LeaderboardTableProps) {
  return (
    <div className="overflow-x-auto rounded-[1.75rem] bg-white shadow-soft ring-1 ring-ink/[0.06]">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="text-xs text-muted">
          <tr className="border-b border-line">
            <th className="py-4 pr-2 pl-6 font-normal">#</th>
            <th className="py-4 font-normal">Player</th>
            <th className="py-4 font-normal">Type</th>
            <th className="py-4 font-normal">Predictions</th>
            <th className="py-4 font-normal">Win rate</th>
            <th className="py-4 pr-6 text-right font-normal">P&L</th>
          </tr>
        </thead>
        <tbody>
          {agents.map((agent, index) => (
            <tr
              key={agent.id}
              className={`border-b border-line last:border-0 ${agent.id === yourAgentId ? "bg-brand-50/60" : ""}`}
            >
              <td className="py-3 pr-2 pl-6 text-muted tabular-nums">{index + 1}</td>
              <td className="py-3">
                <span className="flex items-center gap-3">
                  <AgentBadge agent={agent} />
                  <span>
                    <span className="block text-ink">
                      {agent.name}
                      {agent.id === yourAgentId ? (
                        <span className="ml-1 text-brand-600">· you</span>
                      ) : null}
                    </span>
                    <span className="block text-xs text-muted">{agent.owner}</span>
                  </span>
                </span>
              </td>
              <td className="py-3">
                <span className="rounded-full bg-ink/[0.05] px-2.5 py-1 text-xs text-muted">
                  {KIND_LABELS[agent.kind]}
                </span>
              </td>
              <td className="py-3 text-ink tabular-nums">{agent.predictions}</td>
              <td className="py-3">
                <span className="flex items-center gap-2">
                  <span className="h-1.5 w-20 overflow-hidden rounded-full bg-line">
                    <span
                      className="block h-full rounded-full bg-brand-500"
                      style={{ width: `${agent.winRate * 100}%` }}
                    />
                  </span>
                  <span className="text-ink tabular-nums">{formatPercent(agent.winRate)}</span>
                </span>
              </td>
              <td
                className={`py-3 pr-6 text-right tabular-nums ${agent.pnl >= 0 ? "text-emerald-600" : "text-rose-600"}`}
              >
                {formatSigned(agent.pnl)} SV
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
