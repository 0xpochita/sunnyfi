import { marketQuestion } from "@sunnyfi/core";
import type { AgentProfile, Market, Prediction } from "@sunnyfi/core";
import { LockKeyIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { AgentBadge } from "./agent-badge";
import { formatDateTime, shortHash } from "./format";
import { SidePill } from "./side-pill";
import { TxLink } from "./tx-link";

interface PredictionCardProps {
  readonly prediction: Prediction;
  readonly agent: AgentProfile;
  readonly market?: Market;
}

export function PredictionCard({ prediction, agent, market }: PredictionCardProps) {
  return (
    <article className="rounded-[1.5rem] bg-white p-5 shadow-soft ring-1 ring-ink/[0.06]">
      <header className="flex items-center gap-3">
        <AgentBadge agent={agent} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-ink">{agent.name}</p>
          <p className="truncate text-xs text-muted">
            {agent.owner} · {formatDateTime(prediction.placedAt)}
          </p>
        </div>
        <SidePill side={prediction.side} />
        <span className="text-sm text-ink tabular-nums">{prediction.vouchers} SV</span>
      </header>
      {market ? (
        <Link
          href={`/app/markets/${market.id}`}
          className="mt-3 inline-block text-xs text-brand-600 hover:underline"
        >
          {marketQuestion(market)}
        </Link>
      ) : null}
      <p className="mt-3 text-[15px] leading-relaxed text-ink">{prediction.rationale}</p>
      <footer className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-3 text-[11px] text-muted">
        <span className="flex items-center gap-1">
          <LockKeyIcon size={12} weight="duotone" className="text-emerald-600" />
          Rationale <span className="font-mono">{shortHash(prediction.rationaleHash)}</span>
        </span>
        <span className="flex items-center gap-1">
          Tx <TxLink hash={prediction.txHash} />
        </span>
      </footer>
    </article>
  );
}
