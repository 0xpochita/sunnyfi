import { arena } from "@/composition/container";
import { ActivityRows } from "@/presentation/app/activity-rows";
import { AgentSettings } from "@/presentation/app/agent-settings";
import { formatPercent, formatSigned } from "@/presentation/app/format";
import { PageIntro } from "@/presentation/app/kit";
import { ListGroup } from "@/presentation/app/list";
import { SunnyMascot } from "@/presentation/ui/sunny-mascot";
import { compileMandateAction } from "../actions";
import { getViewer } from "../viewer";

export default async function AgentPage() {
  const viewer = await getViewer();
  const [account, agents, activity] = await Promise.all([
    arena.getAccount(viewer),
    arena.listAgents(),
    arena.listActivity(viewer),
  ]);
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
        voucherBalance={account.vouchers - account.vouchersInPlay}
        compile={compileMandateAction}
      />
      <div className="mt-8">
        <ListGroup
          title="Activity"
          footer="Every row links to its testnet transaction. The mandate is enforced by the contract, not by trust."
        >
          <ActivityRows items={activity} />
        </ListGroup>
      </div>
    </div>
  );
}
