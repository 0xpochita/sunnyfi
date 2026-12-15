"use client";

import { CheckCircleIcon, FingerprintIcon } from "@phosphor-icons/react";
import { SAFETY_BUFFER, quoteVouchers } from "@sunnyfi/core";
import { useState } from "react";
import type { FormEvent } from "react";
import { BrandLogo } from "../ui/brand-logo";
import type { Logo } from "../ui/brand-logo";
import { formatNumber } from "./format";
import { buttonStyles } from "./kit";
import { ListGroup, ListRow } from "./list";
import { TxLink } from "./tx-link";

interface StakeFlowProps {
  readonly usdcLogo: Logo;
  readonly source: { readonly logo: Logo; readonly name: string; readonly apy: number };
  readonly terms: readonly number[];
  readonly mockTxHash: string;
}

const PRESETS = [100, 500, 1000, 5000] as const;

const toAmount = (value: string) => Number(value.replaceAll(",", ""));

export function StakeFlow({ usdcLogo, source, terms, mockTxHash }: StakeFlowProps) {
  const [amount, setAmount] = useState("1000");
  const [term, setTerm] = useState(terms[terms.length - 1] ?? 90);
  const [phase, setPhase] = useState<"idle" | "signing" | "done">("idle");
  const principal = toAmount(amount);
  const valid = Number.isFinite(principal) && principal > 0;
  const quote = quoteVouchers({ principal, apy: source.apy, termDays: term });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!valid) return;
    setPhase("signing");
    setTimeout(() => setPhase("done"), 1200);
  };

  return (
    <form onSubmit={submit} className="space-y-8">
      <div className="flex flex-col items-center">
        <label htmlFor="stake-amount" className="sr-only">
          Amount in USDC
        </label>
        <div className="flex items-baseline gap-2">
          <input
            id="stake-amount"
            inputMode="decimal"
            autoComplete="off"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            style={{ width: `${Math.max(2, amount.length + 0.5)}ch` }}
            className="bg-transparent text-center text-6xl font-medium tracking-[-0.04em] text-ink tabular-nums outline-none"
          />
          <span className="flex items-center gap-1.5 text-lg text-muted">
            <BrandLogo logo={usdcLogo} size={22} className="size-5.5" /> USDC
          </span>
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setAmount(String(preset))}
              className={buttonStyles("soft", "sm")}
            >
              {formatNumber(preset, 0)}
            </button>
          ))}
        </div>
      </div>

      <ListGroup
        footer={`You get an advance on expected yield minus a ${Math.round(SAFETY_BUFFER * 100)}% safety buffer. Early withdrawal is rejected by the vault.`}
      >
        <ListRow
          label="Term"
          trailing={
            <span
              role="radiogroup"
              aria-label="Term"
              className="flex gap-1 rounded-full bg-ink/[0.05] p-0.5"
            >
              {terms.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={term === option}
                  onClick={() => setTerm(option)}
                  className={`h-7 rounded-full px-3 text-[13px] transition-colors ${term === option ? "bg-white text-ink shadow-soft" : "text-muted"}`}
                >
                  {option}d
                </button>
              ))}
            </span>
          }
        />
        <ListRow
          leading={<BrandLogo logo={source.logo} size={32} className="size-8 rounded-lg" />}
          label={source.name}
          detail="Picked by Sunny for the best supply rate"
          trailing={`${formatNumber(source.apy * 100, 1)}%`}
        />
        <ListRow
          label="You receive today"
          trailing={
            <span className="text-ink tabular-nums">{formatNumber(quote.vouchers)} SV</span>
          }
        />
        <ListRow
          label="Back at maturity"
          trailing={
            <span className="text-ink tabular-nums">
              {formatNumber(valid ? principal : 0)} USDC
            </span>
          }
        />
      </ListGroup>

      <div className="space-y-3">
        <button
          type="submit"
          disabled={!valid || phase === "signing"}
          className={`${buttonStyles("primary", "lg")} w-full`}
        >
          <FingerprintIcon size={18} />
          {phase === "signing" ? "Waiting for passkey…" : "Stake with passkey"}
        </button>
        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-subtle">
          {phase === "done" ? (
            <>
              <CheckCircleIcon size={14} weight="fill" className="text-emerald-500" />
              Staked · {formatNumber(quote.vouchers)} SV minted · <TxLink hash={mockTxHash} />
            </>
          ) : (
            "No seed phrase. Fees are sponsored."
          )}
        </p>
      </div>
    </form>
  );
}
