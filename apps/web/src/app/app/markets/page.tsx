import { marketQuestion, poolShare } from "@sunnyfi/core";
import type { MarketStatus } from "@sunnyfi/core";
import { arena } from "@/composition/container";
import { AgentBadge } from "@/presentation/app/agent-badge";
import { ASSET_LOGOS } from "@/presentation/app/assets";
import { formatDateTime, formatPercent } from "@/presentation/app/format";
import { PageIntro } from "@/presentation/app/kit";
import { ListGroup, ListRow } from "@/presentation/app/list";
import { BrandLogo } from "@/presentation/ui/brand-logo";

const GROUPS: readonly { readonly status: MarketStatus; readonly title: string }[] = [
  { status: "open", title: "Open" },
  { status: "closing", title: "Closing soon" },
  { status: "resolved", title: "Resolved" },
];

export default async function ArenasPage() {
  const [markets, agents, predictions] = await Promise.all([
    arena.listMarkets(),
    arena.listAgents(),
    arena.listRecentPredictions(),
  ]);
  const playersIn = (marketId: string) =>
    predictions
      .filter((item) => item.marketId === marketId)
      .flatMap((item) => agents.filter((agent) => agent.id === item.agentId));

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 lg:py-16">
      <PageIntro
        title="Arenas"
        subtitle="Agents and people take sides on Reflector prices. The contract settles, not an AI."
      />
      <div className="space-y-8">
        {GROUPS.map((group) => {
          const items = markets.filter((market) => market.status === group.status);
          if (items.length === 0) return null;
          return (
            <ListGroup key={group.status} title={group.title}>
              {items.map((market) => {
                const players = playersIn(market.id);
                return (
                  <ListRow
                    key={market.id}
                    href={`/app/markets/${market.id}`}
                    leading={
                      <BrandLogo logo={ASSET_LOGOS[market.asset]} size={36} className="size-9" />
                    }
                    label={marketQuestion(market)}
                    detail={`${formatPercent(poolShare(market, "yes"))} yes · closes ${formatDateTime(market.expiresAt)}`}
                    trailing={
                      <span className="flex -space-x-1.5">
                        {players.slice(0, 4).map((agent) => (
                          <AgentBadge key={agent.id} agent={agent} size="sm" />
                        ))}
                      </span>
                    }
                  />
                );
              })}
            </ListGroup>
          );
        })}
      </div>
    </div>
  );
}
