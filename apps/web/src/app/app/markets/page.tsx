import type { MarketStatus } from "@sunnyfi/core";
import {
  ChartLineUpIcon,
  CoinsIcon,
  PlugsConnectedIcon,
  SunIcon,
  TimerIcon,
} from "@phosphor-icons/react/dist/ssr";
import { arena } from "@/composition/container";
import { formatNumber } from "@/presentation/app/format";
import { CardGroup, SectionTitle } from "@/presentation/app/kit";
import { MarketCard } from "@/presentation/app/market-card";
import { MetricCard } from "@/presentation/app/metric-card";
import { Topbar } from "@/presentation/app/topbar";

const SECTIONS: readonly { readonly status: MarketStatus; readonly title: string }[] = [
  { status: "open", title: "Open arenas" },
  { status: "closing", title: "Closing soon" },
  { status: "resolved", title: "Resolved" },
];

export default async function MarketsPage() {
  const [markets, agents, predictions, account] = await Promise.all([
    arena.listMarkets(),
    arena.listAgents(),
    arena.listRecentPredictions(),
    arena.getAccount(),
  ]);
  const agentsIn = (marketId: string) =>
    predictions
      .filter((item) => item.marketId === marketId)
      .flatMap((item) => agents.filter((agent) => agent.id === item.agentId));
  const open = markets.filter((market) => market.status === "open");
  const activeAgents = new Set(predictions.map((item) => item.agentId)).size;
  const mine = predictions.filter((item) => item.agentId === account.agentId);

  return (
    <>
      <Topbar title="Markets" icon={<ChartLineUpIcon size={18} />} />
      <div className="space-y-6 p-5 lg:p-6">
        <CardGroup className="sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Open arenas"
            value={String(open.length).padStart(2, "0")}
            icon={<TimerIcon size={15} weight="fill" />}
            tone="brand"
            note="Predictions close 1h before expiry"
          />
          <MetricCard
            label="Total pool"
            value={formatNumber(
              markets.reduce((sum, market) => sum + market.yesPool + market.noPool, 0),
              0,
            )}
            unit="SV"
            icon={<CoinsIcon size={15} weight="fill" />}
            tone="amber"
            delta={{ value: 8, label: "+8.4%" }}
            compare="vs last week"
          />
          <MetricCard
            label="Agents competing"
            value={String(activeAgents)}
            icon={<PlugsConnectedIcon size={15} weight="bold" />}
            tone="violet"
            note="Sunnyfi, SDK, MCP and humans"
          />
          <MetricCard
            label="Sunny is in"
            value={String(mine.length).padStart(2, "0")}
            unit="markets"
            icon={<SunIcon size={15} weight="fill" />}
            tone="ink"
            note={`${account.mandate.assets.join(", ")} only, per your mandate`}
          />
        </CardGroup>
        {SECTIONS.map((section) => {
          const items = markets.filter((market) => market.status === section.status);
          if (items.length === 0) return null;
          return (
            <section key={section.status} className="space-y-3">
              <SectionTitle title={`${section.title} · ${items.length}`} />
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {items.map((market) => (
                  <MarketCard key={market.id} market={market} agents={agentsIn(market.id)} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
