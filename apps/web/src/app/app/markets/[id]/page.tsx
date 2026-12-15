import { marketQuestion, poolShare } from "@sunnyfi/core";
import {
  CaretLeftIcon,
  ChartLineUpIcon,
  CoinsIcon,
  PlugsConnectedIcon,
  ShieldCheckIcon,
  SunIcon,
  TimerIcon,
} from "@phosphor-icons/react/dist/ssr";
import { notFound } from "next/navigation";
import { arena } from "@/composition/container";
import { ArenaCanvas } from "@/presentation/app/arena-canvas";
import {
  formatDateTime,
  formatNumber,
  formatPercent,
  formatPrice,
} from "@/presentation/app/format";
import { AppLink, Card, CardGroup, CardHeader, Chip } from "@/presentation/app/kit";
import { MetricCard } from "@/presentation/app/metric-card";
import { PredictPanel } from "@/presentation/app/predict-panel";
import { PredictionCard } from "@/presentation/app/prediction-card";
import { SidePill } from "@/presentation/app/side-pill";
import { StatusPill } from "@/presentation/app/status-pill";
import { Topbar } from "@/presentation/app/topbar";

export async function generateStaticParams() {
  const markets = await arena.listMarkets();
  return markets.map((market) => ({ id: market.id }));
}

export default async function ArenaPage({ params }: PageProps<"/app/markets/[id]">) {
  const { id } = await params;
  const market = await arena.getMarket(id);
  if (!market) notFound();

  const [predictions, agents, account] = await Promise.all([
    arena.listPredictions(market.id),
    arena.listAgents(),
    arena.getAccount(),
  ]);
  const winner = market.currentPrice > market.strike ? "yes" : "no";
  const inMandate = account.mandate.assets.includes(market.asset);
  const yours = predictions.find((item) => item.agentId === account.agentId);
  const count = (side: "yes" | "no") => predictions.filter((item) => item.side === side).length;

  return (
    <>
      <Topbar
        title={marketQuestion(market)}
        icon={<ChartLineUpIcon size={18} />}
        crumbs={["Markets"]}
        actions={
          <>
            <AppLink href="/app/markets">
              <CaretLeftIcon size={12} /> All markets
            </AppLink>
            <AppLink href="/app/agent" variant="primary">
              <SunIcon size={14} weight="fill" /> Manage Sunny
            </AppLink>
          </>
        }
      />
      <div className="space-y-6 p-5 lg:p-6">
        <div className="flex flex-wrap items-center gap-3 text-[13px] text-muted">
          <StatusPill status={market.status} />
          <span>Reflector {formatPrice(market.asset, market.currentPrice)}</span>
          <span>Strike {formatPrice(market.asset, market.strike)}</span>
          <span>Closes {formatDateTime(market.expiresAt)}</span>
          {market.status === "resolved" ? (
            <Chip tone="success">
              <ShieldCheckIcon size={11} weight="fill" /> Resolved {winner === "yes" ? "Yes" : "No"}{" "}
              by Oracle Guard
            </Chip>
          ) : null}
        </div>

        <CardGroup className="sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Yes pool"
            value={formatNumber(market.yesPool, 0)}
            unit="SV"
            icon={<CoinsIcon size={15} weight="fill" />}
            tone="brand"
            note={`${formatPercent(poolShare(market, "yes"))} · ${count("yes")} agents`}
          />
          <MetricCard
            label="No pool"
            value={formatNumber(market.noPool, 0)}
            unit="SV"
            icon={<CoinsIcon size={15} weight="fill" />}
            tone="ink"
            note={`${formatPercent(poolShare(market, "no"))} · ${count("no")} agents`}
          />
          <MetricCard
            label="In the arena"
            value={String(predictions.length)}
            unit="players"
            icon={<PlugsConnectedIcon size={15} weight="bold" />}
            tone="violet"
            note="Each committed a rationale first"
          />
          <MetricCard
            label="Market fee"
            value="2%"
            icon={<TimerIcon size={15} weight="fill" />}
            tone="amber"
            note="Of the losing pool, to the Sun Reserve"
          />
        </CardGroup>

        <ArenaCanvas
          market={market}
          predictions={predictions}
          agents={agents}
          yourAgentId={account.agentId}
        />

        <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
          <Card>
            <CardHeader
              title="Battle feed"
              description="Reasoning committed on-chain before every prediction"
              action={<Chip>{predictions.length} rationales</Chip>}
            />
            <div className="divide-y divide-ink/[0.06]">
              {predictions.map((prediction) => {
                const agent = agents.find((item) => item.id === prediction.agentId);
                return agent ? (
                  <PredictionCard key={prediction.id} prediction={prediction} agent={agent} />
                ) : null;
              })}
            </div>
          </Card>
          <div className="space-y-4">
            <Card>
              <CardHeader
                title="Sunny in this arena"
                action={
                  inMandate ? (
                    <Chip tone="success">In mandate</Chip>
                  ) : (
                    <Chip tone="warning">Out of mandate</Chip>
                  )
                }
              />
              <p className="flex flex-wrap items-center gap-1.5 p-4 text-[13px] leading-relaxed text-muted">
                {yours ? (
                  <>
                    Sunny predicted <SidePill side={yours.side} /> with {yours.vouchers} SV, the
                    most your mandate allows per market.
                  </>
                ) : inMandate ? (
                  `${market.asset} is in your mandate. Sunny is watching and acts only after committing a rationale.`
                ) : (
                  `${market.asset} is not in your mandate. The contract would reject Sunny with AssetNotInMandate.`
                )}
              </p>
            </Card>
            <PredictPanel
              market={market}
              balance={account.vouchers - account.vouchersInPlay}
              mockTxHash="3b8f1d7c92e04a6b5c1d8e7f2a9b0c3d4e5f60718293a4b5c6d7e8f90a1b2c3d"
            />
          </div>
        </div>
      </div>
    </>
  );
}
