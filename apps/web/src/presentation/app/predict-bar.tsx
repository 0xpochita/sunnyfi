"use client";

import { FingerprintIcon, MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { estimatePayout } from "@sunnyfi/core";
import type { Market, Side } from "@sunnyfi/core";
import { useState } from "react";
import { predictTask } from "@/wallet/tasks";
import { useChainAction } from "@/wallet/use-chain-action";
import { ActionStatus } from "./action-status";
import { formatNumber } from "./format";
import { buttonStyles } from "./kit";

interface PredictBarProps {
  readonly market: Pick<Market, "id" | "yesPool" | "noPool" | "status">;
  readonly balance: number;
}

export function PredictBar({ market, balance }: PredictBarProps) {
  const [side, setSide] = useState<Side>("yes");
  const [vouchers, setVouchers] = useState(1);
  const { run, state, ready } = useChainAction();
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

  if (closed) {
    return <p className="text-center text-sm text-muted">Predictions are closed for this arena.</p>;
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 rounded-[1.75rem] bg-white p-2 shadow-[0_8px_30px_-12px_rgb(28_20_15/0.25)] ring-1 ring-ink/[0.08]">
        <div
          role="radiogroup"
          aria-label="Side"
          className="flex gap-1 rounded-full bg-ink/[0.05] p-1"
        >
          {(["yes", "no"] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={side === option}
              onClick={() => setSide(option)}
              className={`h-8 rounded-full px-4 text-sm font-medium transition-colors ${side === option ? (option === "yes" ? "bg-brand-500 text-white" : "bg-ink text-white") : "text-muted hover:text-ink"}`}
            >
              {option === "yes" ? "Yes" : "No"}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Fewer vouchers"
            disabled={vouchers <= 1}
            onClick={() => setVouchers((value) => Math.max(1, value - 1))}
            className={`${buttonStyles("soft", "sm")} size-8 px-0`}
          >
            <MinusIcon size={12} />
          </button>
          <span className="w-12 text-center text-sm text-ink tabular-nums">{vouchers} SV</span>
          <button
            type="button"
            aria-label="More vouchers"
            disabled={vouchers >= max}
            onClick={() => setVouchers((value) => Math.min(max, value + 1))}
            className={`${buttonStyles("soft", "sm")} size-8 px-0`}
          >
            <PlusIcon size={12} />
          </button>
        </div>
        <span className="flex-1 text-right text-[13px] text-muted">
          Win <span className="text-emerald-700 tabular-nums">{formatNumber(payout)} SV</span>
        </span>
        <button
          type="button"
          disabled={!ready || state.status === "pending" || balance < vouchers}
          onClick={() => run(predictTask(market.id, side, vouchers))}
          className={buttonStyles("primary", "md")}
        >
          <FingerprintIcon size={16} /> {state.status === "pending" ? "Signing…" : "Predict"}
        </button>
      </div>
      <p className="text-center text-xs text-subtle">
        <ActionStatus
          state={state}
          idle={
            balance < 1
              ? "Stake first to get Sun Vouchers for this arena."
              : "If it misses you lose only those vouchers. Your principal is never touched."
          }
          done="Prediction placed"
        />
      </p>
    </div>
  );
}
