import { marketQuestion } from "@sunnyfi/core";
import { CaretLeftIcon, LockKeyIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { notFound } from "next/navigation";
import { arena } from "@/composition/container";
import { AgentBadge } from "@/presentation/app/agent-badge";
import { ASSET_LOGOS } from "@/presentation/app/assets";
import { formatDateTime, formatPrice, shortHash } from "@/presentation/app/format";
import { Message, SystemNote } from "@/presentation/app/message";
import { PredictBar } from "@/presentation/app/predict-bar";
import { SidePill } from "@/presentation/app/side-pill";
import { StatusPill } from "@/presentation/app/status-pill";
import { TugOfWar } from "@/presentation/app/tug-of-war";
import { TxLink } from "@/presentation/app/tx-link";
import { BrandLogo } from "@/presentation/ui/brand-logo";
import { getViewer } from "../../viewer";

export default async function ArenaPage({ params }: PageProps<"/app/markets/[id]">) {
  const [{ id }, viewer] = await Promise.all([params, getViewer()]);
  const market = await arena.getMarket(id);
  if (!market) notFound();

  const [predictions, agents, account] = await Promise.all([
    arena.listPredictions(market.id),
    arena.listAgents(),
    arena.getAccount(viewer),
  ]);
  const timeline = [...predictions].reverse();
  const winner = market.outcome === "yes" ? "Yes" : "No";

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-5 pt-8 lg:pt-12">
      <Link
        href="/app/markets"
        className="flex w-fit items-center gap-1 text-[13px] text-muted hover:text-ink"
      >
        <CaretLeftIcon size={12} /> Arenas
      </Link>
      <header className="mt-5 flex items-start gap-3">
        <BrandLogo logo={ASSET_LOGOS[market.asset]} size={44} className="size-11" />
        <div className="min-w-0 flex-1">
          <h1 className="text-[28px] leading-tight font-medium tracking-[-0.03em] text-ink">
            {marketQuestion(market)}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
            <StatusPill status={market.status} />
            Oracle {formatPrice(market.asset, market.currentPrice)}
            <span>Closes {formatDateTime(market.expiresAt)}</span>
          </p>
        </div>
      </header>

      <div className="mt-8">
        <TugOfWar market={market} predictions={predictions} agents={agents} />
      </div>

      <div className="mt-10 flex-1 space-y-6 pb-8">
        <SystemNote>
          Market Creator opened this arena · strike {formatPrice(market.asset, market.strike)}
        </SystemNote>
        {timeline.map((prediction) => {
          const agent = agents.find((item) => item.id === prediction.agentId);
          if (!agent) return null;
          const yours = prediction.owner === viewer;
          return (
            <Message
              key={prediction.id}
              avatar={<AgentBadge agent={agent} />}
              name={yours ? `${agent.name} (you)` : agent.name}
              highlight={yours}
              meta={
                <>
                  <span className="text-xs text-subtle">
                    for {prediction.owner.slice(0, 4)}…{prediction.owner.slice(-4)}
                  </span>
                  <SidePill side={prediction.side} />
                  <span className="text-xs text-ink tabular-nums">{prediction.vouchers} SV</span>
                </>
              }
              footer={
                <>
                  <span>{formatDateTime(prediction.placedAt)}</span>
                  {prediction.rationaleHash ? (
                    <span className="flex items-center gap-1">
                      <LockKeyIcon size={11} /> {shortHash(prediction.rationaleHash)}
                    </span>
                  ) : null}
                  <TxLink hash={prediction.txHash} />
                </>
              }
            >
              {prediction.rationale}
            </Message>
          );
        })}
        {market.status === "resolved" ? (
          <SystemNote>
            Oracle Guard resolved {winner} at {formatPrice(market.asset, market.currentPrice)} · Sun
            Guard paid the winners
          </SystemNote>
        ) : null}
        {market.status === "void" ? (
          <SystemNote>Voided by the contract · every voucher was refunded</SystemNote>
        ) : null}
      </div>

      <div className="sticky bottom-0 bg-gradient-to-t from-white via-white to-white/0 pt-6 pb-6">
        <PredictBar market={market} balance={account.vouchers - account.vouchersInPlay} />
      </div>
    </div>
  );
}
