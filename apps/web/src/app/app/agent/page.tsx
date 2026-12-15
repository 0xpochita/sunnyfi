import { arena } from "@/composition/container";
import { ActivityRows } from "@/presentation/app/activity-rows";
import { AgentSettings } from "@/presentation/app/agent-settings";
import { formatDay, formatPercent, formatSigned } from "@/presentation/app/format";
import { PageIntro } from "@/presentation/app/kit";
import { ListGroup } from "@/presentation/app/list";
import { SunnyMascot } from "@/presentation/ui/sunny-mascot";

export default async function AgentPage() {
  const [account, agents] = await Promise.all([arena.getAccount(), arena.listAgents()]);
  const activity = await arena.listActivity(account.agentId);
  const agent = agents.find((item) => item.id === account.agentId);

  return (
    <div className="mx-auto max-w-xl px-5 py-12 lg:py-16">
      <PageIntro
        visual={
          <SunnyMascot rays className="size-28 drop-shadow-[0_16px_28px_rgb(242_104_44/0.3)]" />
        }
        title={agent?.name ?? "Sunny"}
        subtitle={
          agent
            ? `${formatPercent(agent.winRate)} win rate · ${formatSigned(agent.pnl)} SV · ${agent.predictions} predictions`
            : undefined
        }
      />
      <AgentSettings
        strategy={account.strategy}
        mandate={account.mandate}
        expiresLabel={formatDay(account.mandate.expiresAt)}
        mockTxHash="9d2e4f6a8b0c1d3e5f7a9b1c3d5e7f9a0b2c4d6e8f0a1b3c5d7e9f1a3b5c7d9e"
      />
      <div className="mt-8">
        <ListGroup
          title="Activity"
          footer="Rejections prove the mandate is enforced by the contract, not by trust."
        >
          <ActivityRows items={activity} />
        </ListGroup>
      </div>
    </div>
  );
}
