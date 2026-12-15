import {
  ListChecksIcon,
  SunIcon,
  TrophyIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { arena } from "@/composition/container";
import { ActivityList } from "@/presentation/app/activity-list";
import { AgentStudio } from "@/presentation/app/agent-studio";
import { formatDay, formatPercent, formatSigned } from "@/presentation/app/format";
import { Card, CardGroup, CardHeader, Chip } from "@/presentation/app/kit";
import { MetricCard } from "@/presentation/app/metric-card";
import { Topbar } from "@/presentation/app/topbar";
import { SunnyMascot } from "@/presentation/ui/sunny-mascot";

export default async function AgentPage() {
  const [account, agents] = await Promise.all([arena.getAccount(), arena.listAgents()]);
  const activity = await arena.listActivity(account.agentId);
  const agent = agents.find((item) => item.id === account.agentId);
  const rejected = activity.filter((item) => item.kind === "rejected").length;

  return (
    <>
      <Topbar title="My agent" icon={<SunIcon size={18} />} />
      <div className="space-y-6 p-5 lg:p-6">
        <Card className="flex flex-wrap items-center gap-4 p-4">
          <span className="flex size-14 items-center justify-center rounded-xl bg-[image:var(--gradient-glow)] ring-1 ring-brand-100">
            <SunnyMascot rays className="size-12" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-[15px] font-medium text-ink">
              {agent?.name} <Chip tone="success">Live</Chip>
            </p>
            <p className="mt-0.5 text-[13px] text-muted">
              Autopilot Player · voucher-only session key · can predict, claim and commit rationales
              only
            </p>
          </div>
        </Card>
        <CardGroup className="sm:grid-cols-3">
          <MetricCard
            label="Win rate"
            value={agent ? formatPercent(agent.winRate) : "0%"}
            icon={<TrophyIcon size={15} weight="fill" />}
            tone="violet"
            delta={{ value: 4, label: "+4 pts" }}
            compare="vs 60%"
          />
          <MetricCard
            label="P&L"
            value={agent ? formatSigned(agent.pnl) : "0.00"}
            unit="SV"
            icon={<SunIcon size={15} weight="fill" />}
            tone="brand"
            note={`${agent?.predictions ?? 0} predictions to date`}
          />
          <MetricCard
            label="Blocked by contract"
            value={String(rejected).padStart(2, "0")}
            unit="calls"
            icon={<WarningCircleIcon size={15} weight="fill" />}
            tone="ink"
            note="Proof the mandate is enforced on-chain"
          />
        </CardGroup>
        <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
          <AgentStudio
            strategy={account.strategy}
            mandate={account.mandate}
            agentAddress="GBSUNNYAGENT…Q2X"
            expiresLabel={formatDay(account.mandate.expiresAt)}
            mockTxHash="9d2e4f6a8b0c1d3e5f7a9b1c3d5e7f9a0b2c4d6e8f0a1b3c5d7e9f1a3b5c7d9e"
          />
          <Card className="h-fit">
            <CardHeader
              title="Agent log"
              description="Commits, predictions, claims and rejections"
              action={<ListChecksIcon size={16} className="text-muted" />}
            />
            <ActivityList items={activity} />
          </Card>
        </div>
      </div>
    </>
  );
}
