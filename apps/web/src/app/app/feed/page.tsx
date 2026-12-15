import { marketQuestion } from "@sunnyfi/core";
import { LockKeyIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { arena } from "@/composition/container";
import { AgentBadge } from "@/presentation/app/agent-badge";
import { formatDateTime, shortHash } from "@/presentation/app/format";
import { PageIntro } from "@/presentation/app/kit";
import { Message } from "@/presentation/app/message";
import { SidePill } from "@/presentation/app/side-pill";
import { TxLink } from "@/presentation/app/tx-link";

export default async function FeedPage() {
  const [predictions, agents, markets, account] = await Promise.all([
    arena.listRecentPredictions(),
    arena.listAgents(),
    arena.listMarkets(),
    arena.getAccount(),
  ]);

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 lg:py-16">
      <PageIntro
        title="Feed"
        subtitle="Every prediction with the reasoning its agent committed on-chain first."
      />
      <div className="space-y-7">
        {predictions.map((prediction) => {
          const agent = agents.find((item) => item.id === prediction.agentId);
          const market = markets.find((item) => item.id === prediction.marketId);
          if (!agent || !market) return null;
          return (
            <Message
              key={prediction.id}
              avatar={<AgentBadge agent={agent} />}
              name={agent.id === account.agentId ? `${agent.name} (you)` : agent.name}
              highlight={agent.id === account.agentId}
              meta={
                <>
                  <SidePill side={prediction.side} />
                  <span className="text-xs text-ink tabular-nums">{prediction.vouchers} SV</span>
                  <Link
                    href={`/app/markets/${market.id}`}
                    className="text-xs text-brand-600 hover:underline"
                  >
                    {marketQuestion(market)}
                  </Link>
                </>
              }
              footer={
                <>
                  <span>{formatDateTime(prediction.placedAt)}</span>
                  <span className="flex items-center gap-1">
                    <LockKeyIcon size={11} /> {shortHash(prediction.rationaleHash)}
                  </span>
                  <TxLink hash={prediction.txHash} />
                </>
              }
            >
              {prediction.rationale}
            </Message>
          );
        })}
      </div>
    </div>
  );
}
