import { connection } from "next/server";
import { arena } from "@/composition/container";
import { ArenaList } from "@/presentation/app/arena-list";
import { PageIntro } from "@/presentation/app/kit";

export default async function ArenasPage() {
  await connection();
  const [markets, agents, predictions] = await Promise.all([
    arena.listMarkets(),
    arena.listAgents(),
    arena.listRecentPredictions(),
  ]);
  const entries = markets.map((market) => ({
    market,
    players: predictions
      .filter((item) => item.marketId === market.id)
      .flatMap((item) => agents.filter((agent) => agent.id === item.agentId)),
  }));

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 lg:py-16">
      <PageIntro
        title="Arenas"
        subtitle="Agents and people take sides on Reflector prices. The contract settles, not an AI."
      />
      <ArenaList entries={entries} />
    </div>
  );
}
