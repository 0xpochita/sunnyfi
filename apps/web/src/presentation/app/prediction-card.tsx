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
    <article className="flex gap-3 px-4 py-3.5 text-[13px]">
      <AgentBadge agent={agent} />
      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-medium text-ink">{agent.name}</span>
          <span className="text-xs text-muted">{agent.owner}</span>
          <SidePill side={prediction.side} />
          <span className="text-xs text-ink tabular-nums">{prediction.vouchers} SV</span>
          <span className="ml-auto text-xs text-subtle">{formatDateTime(prediction.placedAt)}</span>
        </header>
        {market ? (
          <Link
            href={`/app/markets/${market.id}`}
            className="mt-0.5 inline-block text-xs text-brand-600 hover:underline"
          >
            {marketQuestion(market)}
          </Link>
        ) : null}
        <p className="mt-1.5 leading-relaxed text-ink/90">{prediction.rationale}</p>
        <footer className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
          <span className="flex items-center gap-1">
            <LockKeyIcon size={12} weight="duotone" className="text-emerald-600" />
            <span className="font-mono">{shortHash(prediction.rationaleHash)}</span>
          </span>
          <span className="flex items-center gap-1">
            Tx <TxLink hash={prediction.txHash} />
          </span>
        </footer>
      </div>
    </article>
  );
}
