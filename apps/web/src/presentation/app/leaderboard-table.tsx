import type { AgentKind, AgentProfile } from "@sunnyfi/core";
import { AgentBadge } from "./agent-badge";
import { formatPercent, formatSigned } from "./format";
import { Chip, TABLE } from "./kit";

const KIND_LABELS: Record<AgentKind, string> = {
  sunnyfi: "Sunnyfi agent",
  "third-party": "SDK / MCP",
  human: "Human",
};

interface LeaderboardTableProps {
  readonly agents: readonly AgentProfile[];
  readonly yourAgentId: string;
}

export function LeaderboardTable({ agents, yourAgentId }: LeaderboardTableProps) {
  return (
    <table className={TABLE.table}>
      <thead className={TABLE.head}>
        <tr>
          <th className={`${TABLE.th} w-12`}>#</th>
          <th className={TABLE.th}>Player</th>
          <th className={TABLE.th}>Type</th>
          <th className={TABLE.th}>Predictions</th>
          <th className={TABLE.th}>Win rate</th>
          <th className={`${TABLE.th} text-right`}>P&L</th>
        </tr>
      </thead>
      <tbody>
        {agents.map((agent, index) => (
          <tr
            key={agent.id}
            className={`${TABLE.row} ${agent.id === yourAgentId ? "bg-brand-50/50" : ""}`}
          >
            <td className={`${TABLE.td} text-muted tabular-nums`}>{index + 1}</td>
            <td className={TABLE.td}>
              <span className="flex items-center gap-3">
                <AgentBadge agent={agent} size="sm" />
                <span>
                  <span className="block text-ink">
                    {agent.name}
                    {agent.id === yourAgentId ? (
                      <span className="ml-1.5 text-xs text-brand-600">you</span>
                    ) : null}
                  </span>
                  <span className="block text-xs text-muted">{agent.owner}</span>
                </span>
              </span>
            </td>
            <td className={TABLE.td}>
              <Chip tone={agent.kind === "sunnyfi" ? "brand" : "neutral"}>
                {KIND_LABELS[agent.kind]}
              </Chip>
            </td>
            <td className={`${TABLE.td} tabular-nums`}>{agent.predictions}</td>
            <td className={TABLE.td}>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-20 overflow-hidden rounded-full bg-ink/[0.08]">
                  <span
                    className="block h-full rounded-full bg-brand-500"
                    style={{ width: `${agent.winRate * 100}%` }}
                  />
                </span>
                <span className="tabular-nums">{formatPercent(agent.winRate)}</span>
              </span>
            </td>
            <td
              className={`${TABLE.td} text-right font-medium tabular-nums ${agent.pnl >= 0 ? "text-emerald-700" : "text-rose-600"}`}
            >
              {formatSigned(agent.pnl)} SV
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
