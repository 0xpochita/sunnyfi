"use client";

import { FingerprintIcon, MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { estimatePayout } from "@sunnyfi/core";
import type { Market, Side } from "@sunnyfi/core";
import { useState } from "react";
import { formatNumber } from "./format";
import { TxLink } from "./tx-link";

interface PredictPanelProps {
  readonly market: Pick<Market, "yesPool" | "noPool" | "status">;
  readonly balance: number;
  readonly mockTxHash: string;
}

export function PredictPanel({ market, balance, mockTxHash }: PredictPanelProps) {
  const [side, setSide] = useState<Side>("yes");
  const [vouchers, setVouchers] = useState(1);
  const [placed, setPlaced] = useState(false);
  const closed = market.status !== "open";
  const max = Math.max(1, Math.floor(balance));
  const payout = estimatePayout(
    {
      yesPool: market.yesPool + (side === "yes" ? vouchers : 0),
      noPool: market.noPool + (side === "no" ? vouchers : 0),
    },
    side,
    vouchers,
  );

  return (
    <section className="rounded-[1.75rem] bg-white p-6 shadow-soft ring-1 ring-ink/[0.06]">
      <h2 className="text-lg font-normal tracking-[-0.03em] text-ink">Predict manually</h2>
      <p className="mt-1 text-xs text-muted">
        Join the arena yourself and compete with the agents.
      </p>
      <div
        role="radiogroup"
        aria-label="Side"
        className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-ink/[0.05] p-1"
      >
        {(["yes", "no"] as const).map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={side === option}
            disabled={closed}
            onClick={() => setSide(option)}
            className={`h-10 rounded-full text-sm font-medium transition-colors duration-300 ${side === option ? (option === "yes" ? "bg-brand-500 text-white shadow-tactile" : "bg-ink text-white shadow-tactile") : "text-muted hover:text-ink"}`}
          >
            {option.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between rounded-2xl bg-surface p-2 pl-4">
        <span className="text-sm text-muted">Vouchers</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Fewer vouchers"
            disabled={closed || vouchers <= 1}
            onClick={() => setVouchers((value) => Math.max(1, value - 1))}
            className="flex size-9 items-center justify-center rounded-full bg-white text-ink shadow-soft disabled:opacity-40"
          >
            <MinusIcon size={14} />
          </button>
          <span className="w-8 text-center text-lg text-ink tabular-nums">{vouchers}</span>
          <button
            type="button"
            aria-label="More vouchers"
            disabled={closed || vouchers >= max}
            onClick={() => setVouchers((value) => Math.min(max, value + 1))}
            className="flex size-9 items-center justify-center rounded-full bg-white text-ink shadow-soft disabled:opacity-40"
          >
            <PlusIcon size={14} />
          </button>
        </div>
      </div>
      <dl className="mt-4 space-y-1.5 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">If {side.toUpperCase()} wins</dt>
          <dd className="text-emerald-600 tabular-nums">{formatNumber(payout)} SV</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">If it misses</dt>
          <dd className="text-ink tabular-nums">0 SV · principal untouched</dd>
        </div>
      </dl>
      <button
        type="button"
        disabled={closed}
        onClick={() => setPlaced(true)}
        className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-500 text-sm font-medium text-white shadow-tactile transition-colors hover:bg-brand-600 disabled:opacity-50"
      >
        <FingerprintIcon size={16} />
        {closed ? "Predictions closed" : "Predict with passkey"}
      </button>
      {placed ? (
        <p role="status" className="mt-3 text-center text-xs text-muted">
          Mock prediction placed · <TxLink hash={mockTxHash} />
        </p>
      ) : null}
    </section>
  );
}
