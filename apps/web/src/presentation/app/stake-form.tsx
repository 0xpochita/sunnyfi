"use client";

import { CheckCircleIcon, FingerprintIcon, SparkleIcon } from "@phosphor-icons/react";
import { SAFETY_BUFFER, quoteVouchers } from "@sunnyfi/core";
import { useState } from "react";
import type { FormEvent } from "react";
import { BrandLogo } from "../ui/brand-logo";
import type { Logo } from "../ui/brand-logo";
import { formatNumber } from "./format";
import { Card, CardHeader, Chip, buttonStyles } from "./kit";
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

const PRESETS = [100, 500, 1000, 5000] as const;

const toAmount = (value: string) => Number(value.replaceAll(",", ""));

export function StakeForm({ sources, terms, usdcLogo, mockTxHash }: StakeFormProps) {
  const [amount, setAmount] = useState("1000");
  const [term, setTerm] = useState(terms[terms.length - 1] ?? 90);
  const [phase, setPhase] = useState<Phase>("idle");
  const best = sources.filter((source) => source.available).sort((a, b) => b.apy - a.apy)[0];
  const principal = toAmount(amount);
  const valid = Number.isFinite(principal) && principal > 0;
  const quote = quoteVouchers({ principal, apy: best?.apy ?? 0, termDays: term });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!valid) return;
    setPhase("signing");
    setTimeout(() => setPhase("done"), 1200);
  };

  const rows = [
    { label: "Principal", value: `${formatNumber(valid ? principal : 0)} USDC` },
    {
      label: `Expected yield · ${term}d at ${formatNumber((best?.apy ?? 0) * 100, 1)}%`,
      value: `${formatNumber(quote.expectedYield)} USDC`,
    },
    { label: "Safety buffer", value: `−${Math.round(SAFETY_BUFFER * 100)}%` },
  ];

  return (
    <form onSubmit={submit} className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
      <div className="space-y-4">
        <Card>
          <CardHeader
            title="Amount"
            description="USDC moves into a yield vault and stays locked until maturity"
          />
          <div className="space-y-3 p-4">
            <label htmlFor="stake-amount" className="sr-only">
              Amount in USDC
            </label>
            <div className="flex items-center gap-3 rounded-lg bg-panel px-3 py-2.5 ring-1 ring-ink/[0.08] focus-within:ring-brand-300">
              <input
                id="stake-amount"
                inputMode="decimal"
                autoComplete="off"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="w-full min-w-0 bg-transparent text-2xl font-medium tracking-[-0.02em] text-ink tabular-nums outline-none"
              />
              <span className="flex shrink-0 items-center gap-1.5 rounded-md bg-white px-2 py-1 text-[13px] text-ink shadow-soft ring-1 ring-ink/[0.07]">
                <BrandLogo logo={usdcLogo} size={18} className="size-4.5" />
                USDC
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className={buttonStyles("secondary", "sm")}
                >
                  {formatNumber(preset, 0)}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Term" description="Early withdrawal is rejected by the vault" />
          <div className="p-4">
            <div
              role="radiogroup"
              aria-label="Term"
              className="grid grid-cols-2 gap-1 rounded-lg bg-ink/[0.045] p-0.5"
            >
              {terms.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={term === option}
                  onClick={() => setTerm(option)}
                  className={`h-8 rounded-md text-[13px] transition-colors ${term === option ? "bg-white font-medium text-ink shadow-soft ring-1 ring-ink/[0.07]" : "text-muted hover:text-ink"}`}
                >
                  {option} days
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Yield sources"
            description="Sunny routes your stake to the best available supply rate"
            action={
              <Chip tone="brand">
                <SparkleIcon size={11} weight="fill" /> Agent pick
              </Chip>
            }
          />
          <ul className="divide-y divide-ink/[0.06]">
            {sources.map((source) => {
              const picked = source.name === best?.name;
              return (
                <li
                  key={source.name}
                  className={`flex items-center gap-3 px-4 py-3 text-[13px] ${source.available ? "" : "opacity-55"}`}
                >
                  <span
                    className={`flex size-4 items-center justify-center rounded-full ring-1 ${picked ? "bg-brand-500 ring-brand-500" : "ring-ink/20"}`}
                  >
                    {picked ? <span className="size-1.5 rounded-full bg-white" /> : null}
                  </span>
                  <BrandLogo logo={source.logo} size={28} className="size-7 rounded-lg" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-ink">{source.name}</span>
                    <span className="block text-xs text-muted">{source.note}</span>
                  </span>
                  {source.available ? (
                    <span className="text-ink tabular-nums">
                      {formatNumber(source.apy * 100, 1)}% APY
                    </span>
                  ) : (
                    <Chip>Soon</Chip>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <aside className="h-fit space-y-4 xl:sticky xl:top-20">
        <Card>
          <CardHeader title="Summary" description="Illustrative quote on testnet" />
          <div className="p-4">
            <p className="text-xs text-muted">You receive today</p>
            <p className="mt-1 text-[32px] leading-none font-medium tracking-[-0.03em] text-ink tabular-nums">
              {formatNumber(quote.vouchers)}{" "}
              <span className="text-[13px] font-normal tracking-normal text-muted">SV</span>
            </p>
            <dl className="mt-4 divide-y divide-ink/[0.06] rounded-lg text-[13px] ring-1 ring-ink/[0.07]">
              {rows.map((row) => (
                <div key={row.label} className="flex justify-between gap-4 px-3 py-2">
                  <dt className="text-muted">{row.label}</dt>
                  <dd className="text-ink tabular-nums">{row.value}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 bg-panel px-3 py-2 font-medium">
                <dt className="text-ink">Back at maturity</dt>
                <dd className="text-ink tabular-nums">
                  {formatNumber(valid ? principal : 0)} USDC
                </dd>
              </div>
            </dl>
            <button
              type="submit"
              disabled={!valid || phase === "signing"}
              className={`${buttonStyles("primary", "lg")} mt-4 w-full`}
            >
              <FingerprintIcon size={16} />
              {phase === "signing" ? "Waiting for passkey…" : "Stake with passkey"}
            </button>
            <p className="mt-2 text-center text-xs text-muted">
              No seed phrase. Fees are sponsored.
            </p>
          </div>
        </Card>
        {phase === "done" ? (
          <Card className="flex items-start gap-3 p-4">
            <CheckCircleIcon size={18} weight="fill" className="mt-0.5 shrink-0 text-emerald-500" />
            <div className="text-[13px]">
              <p className="text-ink">
                Staked {formatNumber(principal)} USDC · {formatNumber(quote.vouchers)} SV minted
              </p>
              <p className="mt-0.5 text-xs text-muted">
                vault.deposit · <TxLink hash={mockTxHash} />
              </p>
            </div>
          </Card>
        ) : null}
      </aside>
    </form>
  );
}
