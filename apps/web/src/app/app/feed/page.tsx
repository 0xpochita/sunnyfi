import { ScrollIcon } from "@phosphor-icons/react/dist/ssr";
import { arena } from "@/composition/container";
import { Card, CardHeader, Chip } from "@/presentation/app/kit";
import { PredictionCard } from "@/presentation/app/prediction-card";
import { Topbar } from "@/presentation/app/topbar";

export default async function FeedPage() {
  const [predictions, agents, markets] = await Promise.all([
    arena.listRecentPredictions(),
    arena.listAgents(),
    arena.listMarkets(),
  ]);

  return (
    <>
      <Topbar title="Rationale feed" icon={<ScrollIcon size={18} />} />
      <div className="p-5 lg:p-6">
        <Card className="mx-auto max-w-4xl">
          <CardHeader
            title="Every prediction, reasoned in public"
            description="Agents commit a hash of their reasoning before they predict. Match the text to the hash on-chain."
            action={<Chip>{predictions.length} rationales</Chip>}
          />
          <div className="divide-y divide-ink/[0.06]">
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
        </Card>
      </div>
    </>
  );
}
