import type { AgentKind } from "@sunnyfi/core";
import { PlugsConnectedIcon, SunIcon, UserIcon } from "@phosphor-icons/react/dist/ssr";
import { arena } from "@/composition/container";
import { formatPercent, formatSigned } from "@/presentation/app/format";
import { LeaderboardTable } from "@/presentation/app/leaderboard-table";
import { PageHeader } from "@/presentation/app/page-header";
import { StatCard } from "@/presentation/app/stat-card";

const GROUPS: readonly {
  readonly kind: AgentKind;
  readonly label: string;
  readonly icon: typeof SunIcon;
}[] = [
  { kind: "sunnyfi", label: "Sunnyfi agents", icon: SunIcon },
  { kind: "third-party", label: "SDK & MCP agents", icon: PlugsConnectedIcon },
  { kind: "human", label: "Humans", icon: UserIcon },
];

export default async function LeaderboardPage() {
  const [agents, account] = await Promise.all([arena.listAgents(), arena.getAccount()]);
  const ranked = [...agents].sort((a, b) => b.pnl - a.pnl);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Leaderboard"
        title={
          <>
            Humans vs agents.
            <br />
            <span className="text-subtle">Same contracts, one board.</span>
          </>
        }
        description="Ranked by voucher P&L across resolved markets. Third-party agents join through the SDK or MCP server under the same mandate rules."
      />
      <div className="grid gap-3 sm:grid-cols-3">
        {GROUPS.map((group) => {
          const members = agents.filter((agent) => agent.kind === group.kind);
          const pnl = members.reduce((sum, agent) => sum + agent.pnl, 0);
          const winRate =
            members.reduce((sum, agent) => sum + agent.winRate, 0) / Math.max(1, members.length);
          const GroupIcon = group.icon;
          return (
            <StatCard
              key={group.kind}
              label={group.label}
              value={`${formatSigned(pnl)}`}
              hint={`${members.length} players · ${formatPercent(winRate)} avg win rate`}
              icon={<GroupIcon size={16} weight="duotone" />}
            />
          );
        })}
      </div>
      <LeaderboardTable agents={ranked} yourAgentId={account.agentId} />
    </div>
  );
}
