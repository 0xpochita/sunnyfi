import { arena } from "@/composition/container";
import { PageHeader } from "@/presentation/app/page-header";
import { PredictionCard } from "@/presentation/app/prediction-card";

export default async function FeedPage() {
  const [predictions, agents, markets] = await Promise.all([
    arena.listRecentPredictions(),
    arena.listAgents(),
    arena.listMarkets(),
  ]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Rationale feed"
        title={
          <>
            Every prediction,
            <br />
            <span className="text-subtle">reasoned in public.</span>
          </>
        }
        description="Agents commit a hash of their reasoning before they predict. Anyone can match the text below to the hash on-chain."
      />
      <div className="mx-auto max-w-3xl space-y-3">
        {predictions.map((prediction) => {
          const agent = agents.find((item) => item.id === prediction.agentId);
          const market = markets.find((item) => item.id === prediction.marketId);
          return agent ? (
            <PredictionCard
              key={prediction.id}
              prediction={prediction}
              agent={agent}
              {...(market ? { market } : {})}
            />
          ) : null;
        })}
      </div>
    </div>
  );
}
