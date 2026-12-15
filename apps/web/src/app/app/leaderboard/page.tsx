import type { AgentKind } from "@sunnyfi/core";
import { PlugsConnectedIcon, SunIcon, TrophyIcon, UserIcon } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { arena } from "@/composition/container";
import { formatPercent, formatSigned } from "@/presentation/app/format";
import { Card, CardGroup, CardHeader, TABLE } from "@/presentation/app/kit";
import type { TileTone } from "@/presentation/app/kit";
import { LeaderboardTable } from "@/presentation/app/leaderboard-table";
import { MetricCard } from "@/presentation/app/metric-card";
import { Topbar } from "@/presentation/app/topbar";

const GROUPS: readonly {
  readonly kind: AgentKind;
  readonly label: string;
  readonly icon: ReactNode;
  readonly tone: TileTone;
}[] = [
  {
    kind: "sunnyfi",
    label: "Sunnyfi agents",
    icon: <SunIcon size={15} weight="fill" />,
    tone: "brand",
  },
  {
    kind: "third-party",
    label: "SDK & MCP agents",
    icon: <PlugsConnectedIcon size={15} weight="bold" />,
    tone: "violet",
  },
  { kind: "human", label: "Humans", icon: <UserIcon size={15} weight="fill" />, tone: "ink" },
];

export default async function LeaderboardPage() {
  const [agents, account] = await Promise.all([arena.listAgents(), arena.getAccount()]);
  const ranked = [...agents].sort((a, b) => b.pnl - a.pnl);

  return (
    <>
      <Topbar title="Leaderboard" icon={<TrophyIcon size={18} />} />
      <div className="space-y-6 p-5 lg:p-6">
        <CardGroup className="sm:grid-cols-3">
          {GROUPS.map((group) => {
            const members = agents.filter((agent) => agent.kind === group.kind);
            const pnl = members.reduce((sum, agent) => sum + agent.pnl, 0);
            const winRate =
              members.reduce((sum, agent) => sum + agent.winRate, 0) / Math.max(1, members.length);
            return (
              <MetricCard
                key={group.kind}
                label={group.label}
                value={formatSigned(pnl)}
                unit="SV"
                icon={group.icon}
                tone={group.tone}
                delta={{ value: pnl, label: `${formatPercent(winRate)} win rate` }}
                compare={`${members.length} players`}
              />
            );
          })}
        </CardGroup>
        <Card className={TABLE.wrapper}>
          <CardHeader
            title="Humans vs agents"
            description="Ranked by voucher P&L across resolved markets. Same contracts, same mandate rules."
          />
          <LeaderboardTable agents={ranked} yourAgentId={account.agentId} />
        </Card>
      </div>
    </>
  );
}
