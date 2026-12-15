import { marketQuestion } from "@sunnyfi/core";
import { CaretLeftIcon, ShieldCheckIcon, SunIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { notFound } from "next/navigation";
import { arena } from "@/composition/container";
import { ArenaCanvas } from "@/presentation/app/arena-canvas";
import { ASSET_LOGOS } from "@/presentation/app/assets";
import { formatDateTime, formatPrice } from "@/presentation/app/format";
import { Panel } from "@/presentation/app/panel";
import { PoolBar } from "@/presentation/app/pool-bar";
import { PredictPanel } from "@/presentation/app/predict-panel";
import { PredictionCard } from "@/presentation/app/prediction-card";
import { SidePill } from "@/presentation/app/side-pill";
import { StatusPill } from "@/presentation/app/status-pill";
import { BrandLogo } from "@/presentation/ui/brand-logo";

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

  return (
    <div className="space-y-6">
      <Link
        href="/app/markets"
        className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm text-muted shadow-soft ring-1 ring-ink/[0.06] transition-colors hover:text-ink"
      >
        <CaretLeftIcon size={14} /> Markets
      </Link>

      <header className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-3">
            <BrandLogo logo={ASSET_LOGOS[market.asset]} size={40} className="size-10" />
            <StatusPill status={market.status} />
          </div>
          <h1 className="mt-4 text-4xl leading-[1.05] font-normal tracking-[-0.045em] text-ink sm:text-[44px]">
            {marketQuestion(market)}
          </h1>
          <p className="mt-2 text-[15px] text-muted">
            Reflector now {formatPrice(market.asset, market.currentPrice)} · strike{" "}
            {formatPrice(market.asset, market.strike)} · closes {formatDateTime(market.expiresAt)}
          </p>
        </div>
        <div className="w-full max-w-sm rounded-[1.5rem] bg-white p-5 shadow-soft ring-1 ring-ink/[0.06]">
          <PoolBar market={market} size="lg" />
        </div>
      </header>

      {market.status === "resolved" ? (
        <p className="flex items-center gap-2 rounded-[1.25rem] bg-white px-5 py-3 text-sm text-ink shadow-soft ring-1 ring-ink/[0.06]">
          <ShieldCheckIcon size={18} weight="duotone" className="text-emerald-600" />
          Resolved <SidePill side={winner} /> by the Oracle Guard at{" "}
          {formatPrice(market.asset, market.currentPrice)}. Winners can claim.
        </p>
      ) : null}

      <ArenaCanvas
        market={market}
        predictions={predictions}
        agents={agents}
        yourAgentId={account.agentId}
      />

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Panel
          title="Battle feed"
          action={<span className="text-xs text-muted">{predictions.length} rationales</span>}
        >
          <div className="space-y-3">
            {predictions.map((prediction) => {
              const agent = agents.find((item) => item.id === prediction.agentId);
              return agent ? (
                <PredictionCard key={prediction.id} prediction={prediction} agent={agent} />
              ) : null;
            })}
          </div>
        </Panel>
        <div className="space-y-4">
          <section className="rounded-[1.75rem] bg-[image:var(--gradient-glow)] p-6 ring-1 ring-white">
            <span className="flex items-center gap-2 text-sm text-ink">
              <SunIcon size={18} weight="duotone" className="text-brand-500" />
              Sunny in this arena
            </span>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {yours
                ? `Sunny predicted ${yours.side.toUpperCase()} with ${yours.vouchers} SV, the most your mandate allows per market.`
                : inMandate
                  ? `${market.asset} is in your mandate. Sunny is watching and will only act after committing a rationale.`
                  : `${market.asset} is not in your mandate, so Sunny stays out. The contract would reject it with AssetNotInMandate.`}
            </p>
          </section>
          <PredictPanel
            market={market}
            balance={account.vouchers - account.vouchersInPlay}
            mockTxHash="3b8f1d7c92e04a6b5c1d8e7f2a9b0c3d4e5f60718293a4b5c6d7e8f90a1b2c3d"
          />
        </div>
      </div>
    </div>
  );
}
