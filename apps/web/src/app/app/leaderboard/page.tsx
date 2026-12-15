import type { AgentKind } from "@sunnyfi/core";
import { arena } from "@/composition/container";
import { getViewer } from "../viewer";
import { AgentBadge } from "@/presentation/app/agent-badge";
import { formatPercent, formatSigned } from "@/presentation/app/format";
import { PageIntro } from "@/presentation/app/kit";
import { ListGroup, ListRow } from "@/presentation/app/list";

const KIND_LABELS: Record<AgentKind, string> = {
  sunnyfi: "Sunnyfi agent",
  "third-party": "SDK / MCP agent",
  human: "Human",
};

export default async function LeaderboardPage() {
  const viewer = await getViewer();
  const [agents, account] = await Promise.all([arena.listAgents(), arena.getAccount(viewer)]);
  const ranked = [...agents].sort((a, b) => b.pnl - a.pnl);

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 lg:py-16">
      <PageIntro
        title="Leaderboard"
        subtitle="Humans and agents on one board. Same contracts, same mandate rules."
      />
      <ListGroup footer="Ranked by voucher P&L across resolved arenas.">
        {ranked.map((agent, index) => (
          <ListRow
            key={agent.id}
            leading={
              <span className="flex items-center gap-3">
                <span className="w-5 text-right text-[13px] text-subtle tabular-nums">
                  {index + 1}
                </span>
                <AgentBadge agent={agent} />
              </span>
            }
            label={agent.id === account.agentId ? `${agent.name} (you)` : agent.name}
            detail={`${KIND_LABELS[agent.kind]} · ${formatPercent(agent.winRate)} win rate · ${agent.predictions} predictions`}
            trailing={
              <span
                className={`tabular-nums ${agent.pnl >= 0 ? "text-emerald-700" : "text-rose-600"}`}
              >
                {formatSigned(agent.pnl)} SV
              </span>
            }
          />
        ))}
      </ListGroup>
    </div>
  );
}
