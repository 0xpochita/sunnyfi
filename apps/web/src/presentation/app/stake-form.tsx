"use client";

import { CheckCircleIcon, FingerprintIcon, SparkleIcon } from "@phosphor-icons/react";
import { SAFETY_BUFFER, quoteVouchers } from "@sunnyfi/core";
import { useState } from "react";
import type { FormEvent } from "react";
import { BrandLogo } from "../ui/brand-logo";
import type { Logo } from "../ui/brand-logo";
import { SunnyMascot } from "../ui/sunny-mascot";
import { formatNumber } from "./format";
import { TxLink } from "./tx-link";

export interface YieldSourceOption {
  readonly logo: Logo;
  readonly name: string;
  readonly apy: number;
  readonly note: string;
  readonly available: boolean;
}

interface StakeFormProps {
  readonly sources: readonly YieldSourceOption[];
  readonly terms: readonly number[];
  readonly usdcLogo: Logo;
  readonly mockTxHash: string;
}

type Phase = "idle" | "signing" | "done";

const toAmount = (value: string) => Number(value.replaceAll(",", ""));

export function StakeForm({ sources, terms, usdcLogo, mockTxHash }: StakeFormProps) {
  const [amount, setAmount] = useState("1000");
  const [term, setTerm] = useState(terms[terms.length - 1] ?? 90);
  const [phase, setPhase] = useState<Phase>("idle");
  const best = sources.filter((source) => source.available).sort((a, b) => b.apy - a.apy)[0];
  const principal = toAmount(amount);
  const quote = quoteVouchers({ principal, apy: best?.apy ?? 0, termDays: term });
  const valid = Number.isFinite(principal) && principal > 0;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!valid) return;
    setPhase("signing");
    setTimeout(() => setPhase("done"), 1200);
  };

  const rows = [
    { label: "Principal", value: `${formatNumber(principal || 0)} USDC` },
    { label: `Expected yield · ${term} days`, value: `${formatNumber(quote.expectedYield)} USDC` },
    { label: "Safety buffer", value: `−${Math.round(SAFETY_BUFFER * 100)}%` },
  ];

  return (
    <form onSubmit={submit} className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
      <div className="space-y-4">
        <section className="rounded-[1.75rem] bg-white p-6 shadow-soft ring-1 ring-ink/[0.06]">
          <label htmlFor="stake-amount" className="text-[13px] text-muted">
            You stake
          </label>
          <div className="mt-2 flex items-center gap-3">
            <input
              id="stake-amount"
              inputMode="decimal"
              autoComplete="off"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="w-full min-w-0 bg-transparent text-5xl font-normal tracking-[-0.05em] text-ink tabular-nums outline-none"
            />
            <span className="flex shrink-0 items-center gap-2 rounded-full bg-surface py-1.5 pr-3.5 pl-1.5 text-sm text-ink">
              <BrandLogo logo={usdcLogo} size={24} className="size-6" />
              USDC
            </span>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {[100, 500, 1000, 5000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(String(preset))}
                className="rounded-full bg-ink/[0.05] px-3 py-1.5 text-xs text-ink transition-colors hover:bg-ink/10"
              >
                {formatNumber(preset, 0)}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-[1.75rem] bg-white p-6 shadow-soft ring-1 ring-ink/[0.06]">
          <p className="text-[13px] text-muted">Term</p>
          <div
            role="radiogroup"
            aria-label="Term"
            className="mt-3 flex gap-1 rounded-full bg-ink/[0.05] p-1"
          >
            {terms.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={term === option}
                onClick={() => setTerm(option)}
                className={`h-10 flex-1 rounded-full text-sm transition-colors duration-300 ${term === option ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink"}`}
              >
                {option} days
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">
            Principal is locked until maturity. Early withdrawal is rejected by the vault.
          </p>
        </section>

        <section className="rounded-[1.75rem] bg-white p-6 shadow-soft ring-1 ring-ink/[0.06]">
          <div className="flex items-center justify-between">
            <p className="text-[13px] text-muted">Yield sources</p>
            <span className="flex items-center gap-1 text-xs text-brand-600">
              <SparkleIcon size={14} weight="fill" /> Sunny picks the best rate
            </span>
          </div>
          <ul className="mt-3 space-y-2">
            {sources.map((source) => {
              const picked = source.name === best?.name;
              return (
                <li
                  key={source.name}
                  className={`flex items-center gap-3 rounded-2xl p-3 ring-1 transition-colors ${picked ? "bg-brand-50 ring-brand-100" : "ring-ink/[0.06]"} ${source.available ? "" : "opacity-55"}`}
                >
                  <BrandLogo logo={source.logo} size={36} className="size-9 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-ink">{source.name}</p>
                    <p className="text-xs text-muted">{source.note}</p>
                  </div>
                  <span className="text-sm text-ink tabular-nums">
                    {source.available ? `${formatNumber(source.apy * 100, 1)}%` : "Soon"}
                  </span>
                  {picked ? (
                    <CheckCircleIcon size={20} weight="fill" className="text-brand-500" />
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <aside className="h-fit space-y-4 lg:sticky lg:top-28">
        <section className="relative overflow-hidden rounded-[1.75rem] bg-[image:var(--gradient-glow)] p-6 ring-1 ring-white">
          <SunnyMascot rays className="absolute -top-6 -right-6 size-28 opacity-90" />
          <p className="text-[13px] text-muted">You receive today</p>
          <p className="mt-2 text-6xl font-normal tracking-[-0.05em] text-ink tabular-nums">
            {formatNumber(quote.vouchers)}
          </p>
          <p className="text-sm text-muted">Sun Vouchers</p>
          <dl className="mt-6 space-y-2 rounded-2xl bg-white/80 p-4 text-sm">
            {rows.map((row) => (
              <div key={row.label} className="flex justify-between gap-4">
                <dt className="text-muted">{row.label}</dt>
                <dd className="text-ink tabular-nums">{row.value}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 border-t border-line pt-2">
              <dt className="text-ink">Back at maturity</dt>
              <dd className="text-ink tabular-nums">{formatNumber(principal || 0)} USDC</dd>
            </div>
          </dl>
          <button
            type="submit"
            disabled={!valid || phase === "signing"}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-500 text-[15px] font-medium text-white shadow-tactile transition-colors hover:bg-brand-600 disabled:opacity-60"
          >
            <FingerprintIcon size={18} />
            {phase === "signing" ? "Waiting for passkey…" : "Stake with passkey"}
          </button>
          <p className="mt-3 text-center text-xs text-muted">No seed phrase. Fees are sponsored.</p>
        </section>

        {phase === "done" ? (
          <section
            role="status"
            className="flex items-start gap-3 rounded-[1.5rem] bg-white p-4 shadow-soft ring-1 ring-emerald-100"
          >
            <CheckCircleIcon size={22} weight="fill" className="shrink-0 text-emerald-500" />
            <div className="text-sm">
              <p className="text-ink">
                Staked {formatNumber(principal)} USDC · {formatNumber(quote.vouchers)} SV minted
              </p>
              <p className="mt-1 text-xs text-muted">
                Testnet mock transaction <TxLink hash={mockTxHash} />
              </p>
            </div>
          </section>
        ) : null}
      </aside>
    </form>
  );
}
