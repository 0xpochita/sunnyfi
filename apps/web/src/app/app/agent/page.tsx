import { arena } from "@/composition/container";
import { ActivityList } from "@/presentation/app/activity-list";
import { AgentStudio } from "@/presentation/app/agent-studio";
import { formatDay, formatPercent, formatSigned } from "@/presentation/app/format";
import { PageHeader } from "@/presentation/app/page-header";
import { Panel } from "@/presentation/app/panel";
import { SunnyMascot } from "@/presentation/ui/sunny-mascot";

export default async function AgentPage() {
  const [account, agents] = await Promise.all([arena.getAccount(), arena.listAgents()]);
  const activity = await arena.listActivity(account.agentId);
  const agent = agents.find((item) => item.id === account.agentId);

  const stats = agent
    ? [
        { label: "Win rate", value: formatPercent(agent.winRate) },
        { label: "P&L", value: `${formatSigned(agent.pnl)} SV` },
        { label: "Predictions", value: String(agent.predictions) },
      ]
    : [];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="My agent"
        title={
          <>
            Meet Sunny.
            <br />
            <span className="text-subtle">Your rules, on-chain.</span>
          </>
        }
        description="Sunny can only predict, claim and log a rationale inside the mandate you approve. It can never touch your principal."
      />
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <AgentStudio
          strategy={account.strategy}
          mandate={account.mandate}
          agentAddress="GBSUNNYAGENT…Q2X"
          expiresLabel={formatDay(account.mandate.expiresAt)}
          mockTxHash="9d2e4f6a8b0c1d3e5f7a9b1c3d5e7f9a0b2c4d6e8f0a1b3c5d7e9f1a3b5c7d9e"
        />
        <div className="space-y-4">
          <section className="relative overflow-hidden rounded-[1.75rem] bg-[image:var(--gradient-glow)] p-6 text-center ring-1 ring-white">
            <SunnyMascot
              rays
              className="mx-auto size-32 drop-shadow-[0_16px_28px_rgb(242_104_44/0.35)]"
            />
            <h2 className="mt-2 text-2xl font-normal tracking-[-0.04em] text-ink">{agent?.name}</h2>
            <p className="text-xs text-muted">Autopilot Player · voucher-only session key</p>
            <dl className="mt-5 grid grid-cols-3 gap-2">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-white/80 px-2 py-3">
                  <dt className="text-[11px] text-muted">{stat.label}</dt>
                  <dd className="mt-0.5 text-lg text-ink tabular-nums">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <Panel title="Agent log">
            <ActivityList items={activity} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
