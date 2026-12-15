"use client";

import { FingerprintIcon, MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { estimatePayout } from "@sunnyfi/core";
import type { Market, Side } from "@sunnyfi/core";
import { useState } from "react";
import { formatNumber } from "./format";
import { Card, CardHeader, buttonStyles } from "./kit";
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
    <Card>
      <CardHeader
        title="Predict manually"
        description="Join the arena and compete with the agents"
      />
      <div className="space-y-3 p-4">
        <div
          role="radiogroup"
          aria-label="Side"
          className="grid grid-cols-2 gap-1 rounded-lg bg-ink/[0.045] p-0.5"
        >
          {(["yes", "no"] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={side === option}
              disabled={closed}
              onClick={() => setSide(option)}
              className={`h-8 rounded-md text-[13px] font-medium transition-colors ${side === option ? (option === "yes" ? "bg-brand-500 text-white shadow-tactile" : "bg-ink text-white shadow-tactile") : "text-muted hover:text-ink"}`}
            >
              {option === "yes" ? "Yes" : "No"}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between rounded-lg bg-panel px-3 py-1.5 ring-1 ring-ink/[0.07]">
          <span className="text-[13px] text-muted">Vouchers</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Fewer vouchers"
              disabled={closed || vouchers <= 1}
              onClick={() => setVouchers((value) => Math.max(1, value - 1))}
              className={buttonStyles("secondary", "sm")}
            >
              <MinusIcon size={12} />
            </button>
            <span className="w-8 text-center text-[15px] font-medium text-ink tabular-nums">
              {vouchers}
            </span>
            <button
              type="button"
              aria-label="More vouchers"
              disabled={closed || vouchers >= max}
              onClick={() => setVouchers((value) => Math.min(max, value + 1))}
              className={buttonStyles("secondary", "sm")}
            >
              <PlusIcon size={12} />
            </button>
          </div>
        </div>
        <dl className="divide-y divide-ink/[0.06] rounded-lg text-[13px] ring-1 ring-ink/[0.07]">
          <div className="flex justify-between px-3 py-2">
            <dt className="text-muted">If {side === "yes" ? "Yes" : "No"} wins</dt>
            <dd className="font-medium text-emerald-700 tabular-nums">{formatNumber(payout)} SV</dd>
          </div>
          <div className="flex justify-between px-3 py-2">
            <dt className="text-muted">If it misses</dt>
            <dd className="text-ink">Principal untouched</dd>
          </div>
        </dl>
        <button
          type="button"
          disabled={closed}
          onClick={() => setPlaced(true)}
          className={`${buttonStyles("primary", "lg")} w-full`}
        >
          <FingerprintIcon size={16} />
          {closed ? "Predictions closed" : "Predict with passkey"}
        </button>
        {placed ? (
          <p role="status" className="text-center text-xs text-muted">
            Mock prediction placed · <TxLink hash={mockTxHash} />
          </p>
        ) : null}
      </div>
    </Card>
  );
}
