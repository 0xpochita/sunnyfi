import { coverageRatio } from "@sunnyfi/core";
import { CoinsIcon, ShieldCheckIcon, SunIcon, VaultIcon } from "@phosphor-icons/react/dist/ssr";
import { arena } from "@/composition/container";
import { ActivityList } from "@/presentation/app/activity-list";
import { AgentSummary } from "@/presentation/app/agent-summary";
import { formatDay, formatNumber, formatSigned } from "@/presentation/app/format";
import { PageHeader } from "@/presentation/app/page-header";
import { Panel } from "@/presentation/app/panel";
import { PositionList } from "@/presentation/app/position-list";
import { StatCard } from "@/presentation/app/stat-card";
import { ButtonLink } from "@/presentation/ui/button-link";

export default async function OverviewPage() {
  const [account, agents, markets, solvency] = await Promise.all([
    arena.getAccount(),
    arena.listAgents(),
    arena.listMarkets(),
    arena.getSolvency(),
  ]);
  const [activity, predictions] = await Promise.all([
    arena.listActivity(account.agentId),
    arena.listRecentPredictions(),
  ]);
  const agent = agents.find((item) => item.id === account.agentId);
  const positions = predictions
    .filter((item) => item.agentId === account.agentId)
    .flatMap((prediction) => {
      const market = markets.find((item) => item.id === prediction.marketId);
      return market && market.status !== "resolved" ? [{ prediction, market }] : [];
    });

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title={
          <>
            Good morning.
            <br />
            <span className="text-subtle">Sunny is on it.</span>
          </>
        }
        description="Your principal earns in Blend while your agent predicts with the yield."
        actions={
          <>
            <ButtonLink href="/app/markets" variant="secondary">
              Browse markets
            </ButtonLink>
            <ButtonLink href="/app/stake">Stake more</ButtonLink>
          </>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Principal staked"
          value={`${formatNumber(account.principal, 0)}`}
          hint={`USDC · returns ${formatDay(account.maturesAt)}`}
          icon={<VaultIcon size={16} weight="duotone" />}
        />
        <StatCard
          label="Sun Vouchers"
          value={formatNumber(account.vouchers)}
          hint={`${account.vouchersInPlay} in play right now`}
          icon={<CoinsIcon size={16} weight="duotone" />}
        />
        <StatCard
          label="Agent P&L"
          value={agent ? formatSigned(agent.pnl) : "0.00"}
          hint="Vouchers won across resolved markets"
          icon={<SunIcon size={16} weight="duotone" />}
        />
        <StatCard
          label="Protocol coverage"
          value={`${formatNumber(coverageRatio(solvency))}×`}
          hint="Minting pauses below 1.10×"
          icon={<ShieldCheckIcon size={16} weight="duotone" />}
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Panel
          title="Live predictions"
          action={
            <ButtonLink href="/app/markets" size="sm" variant="secondary">
              All markets
            </ButtonLink>
          }
        >
          <PositionList positions={positions} />
        </Panel>
        {agent ? <AgentSummary agent={agent} account={account} /> : null}
      </div>
      <Panel
        title="Recent activity"
        action={
          <ButtonLink href="/app/agent" size="sm" variant="secondary">
            Agent log
          </ButtonLink>
        }
      >
        <ActivityList items={activity} />
      </Panel>
    </div>
  );
}
