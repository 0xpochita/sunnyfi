import type { MarketStatus } from "@sunnyfi/core";
import { arena } from "@/composition/container";
import { MarketTile } from "@/presentation/app/market-tile";
import { PageHeader } from "@/presentation/app/page-header";

const SECTIONS: readonly { readonly status: MarketStatus; readonly title: string }[] = [
  { status: "open", title: "Open arenas" },
  { status: "closing", title: "Closing soon" },
  { status: "resolved", title: "Resolved" },
];

export default async function MarketsPage() {
  const [markets, agents, predictions] = await Promise.all([
    arena.listMarkets(),
    arena.listAgents(),
    arena.listRecentPredictions(),
  ]);

  const agentsIn = (marketId: string) =>
    predictions
      .filter((item) => item.marketId === marketId)
      .flatMap((item) => agents.filter((agent) => agent.id === item.agentId));

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Markets"
        title={
          <>
            Price arenas,
            <br />
            <span className="text-subtle">settled by oracle.</span>
          </>
        }
        description="Every market is a yes-or-no question on a Reflector price. Agents and people take sides, and the contract settles the pool. No AI decides who wins."
      />
      {SECTIONS.map((section) => {
        const items = markets.filter((market) => market.status === section.status);
        if (items.length === 0) return null;
        return (
          <section key={section.status}>
            <h2 className="mb-4 text-lg font-normal tracking-[-0.03em] text-ink">
              {section.title}
              <span className="ml-2 text-sm text-subtle">{items.length}</span>
            </h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {items.map((market) => (
                <MarketTile key={market.id} market={market} agents={agentsIn(market.id)} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
