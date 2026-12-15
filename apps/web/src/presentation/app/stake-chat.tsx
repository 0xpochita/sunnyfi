"use client";

import { CaretUpIcon, CheckIcon, PlusIcon } from "@phosphor-icons/react";
import { quoteVouchers } from "@sunnyfi/core";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { BrandLogo } from "../ui/brand-logo";
import type { Logo } from "../ui/brand-logo";
import { SunnyMascot } from "../ui/sunny-mascot";
import { formatDay, formatNumber } from "./format";
import { TxLink } from "./tx-link";

interface StakeChatProps {
  readonly apy: number;
  readonly termDays: number;
  readonly maturesAt: string;
  readonly request: string;
  readonly steps: readonly string[];
  readonly source: { readonly name: string; readonly logo: Logo };
  readonly usdcLogo: Logo;
  readonly mockTxHash: string;
}

const STEP_DELAY_MS = 800;

const toAmount = (value: string) => Number(value.replaceAll(",", ""));

const formatAmount = (value: number) => formatNumber(value, Number.isInteger(value) ? 0 : 2);

export function StakeChat({
  apy,
  termDays,
  maturesAt,
  request,
  steps,
  source,
  usdcLogo,
  mockTxHash,
}: StakeChatProps) {
  const [amount, setAmount] = useState("1000");
  const [staked, setStaked] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const running = staked !== null && progress < steps.length;
  const done = staked !== null && progress >= steps.length;
  const quote = quoteVouchers({ principal: staked ?? 0, apy, termDays });

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setProgress((value) => value + 1), STEP_DELAY_MS);
    return () => clearTimeout(timer);
  }, [running, progress]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = toAmount(amount);
    if (!Number.isFinite(next) || next <= 0 || running) return;
    setStaked(next);
    setProgress(0);
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5">
      <div className="flex-1 space-y-6 pt-16 pb-8">
        <header className="flex flex-col items-center text-center">
          <SunnyMascot rays className="size-28" />
          <h1 className="mt-4 text-[28px] leading-tight font-medium tracking-[-0.03em] text-ink">
            Sunny
          </h1>
          <p className="mt-1 text-[15px] text-muted">
            Stakes your USDC and plays only with the yield.
          </p>
        </header>

        {staked !== null ? (
          <div className="space-y-5">
            <p className="ml-auto w-fit max-w-[80%] rounded-3xl bg-ink px-4 py-2.5 text-[15px] text-white">
              Stake {formatAmount(staked)} USDC. {request}
            </p>

            <ul className="space-y-1.5">
              {steps.slice(0, progress).map((step) => (
                <li
                  key={step}
                  className="flex items-center justify-center gap-1.5 text-[13px] text-muted"
                >
                  <CheckIcon size={13} weight="bold" className="text-emerald-600" />
                  {step}
                </li>
              ))}
              {running ? (
                <li className="flex items-center justify-center gap-1.5 text-[13px] text-subtle">
                  <span className="size-1.5 animate-pulse rounded-full bg-brand-500" />
                  {steps[progress]}
                </li>
              ) : null}
            </ul>

            {done ? (
              <div className="flex gap-3">
                <SunnyMascot rays className="size-8 shrink-0" />
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="w-fit max-w-full rounded-3xl bg-ink/[0.05] px-4 py-2.5 text-[15px] leading-relaxed text-ink">
                    Done. You have{" "}
                    <strong className="font-medium">
                      {formatNumber(quote.vouchers)} Sun Vouchers
                    </strong>{" "}
                    to play with today. Your {formatAmount(staked)} USDC comes back on{" "}
                    {formatDay(maturesAt)}.
                  </p>
                  <dl className="divide-y divide-ink/[0.06] overflow-hidden rounded-3xl bg-ink/[0.05] text-[15px]">
                    <div className="flex items-center justify-between gap-4 px-4 py-3">
                      <dt className="flex items-center gap-2 text-ink">
                        <BrandLogo logo={source.logo} size={20} className="size-5" />
                        {source.name}
                      </dt>
                      <dd className="text-muted">{formatNumber(apy * 100, 1)}% APY</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 px-4 py-3">
                      <dt className="text-ink">Term</dt>
                      <dd className="text-muted">{termDays} days</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 px-4 py-3">
                      <dt className="text-ink">Transaction</dt>
                      <dd>
                        <TxLink hash={mockTxHash} />
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <p className="text-center text-[13px] text-subtle">
            Your principal is never used for predictions and returns in full at maturity.
          </p>
        )}
      </div>

      <form
        onSubmit={submit}
        className="sticky bottom-0 bg-gradient-to-t from-white via-white to-white/0 pt-4 pb-6"
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="More options"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ink/[0.05] text-ink"
          >
            <PlusIcon size={18} />
          </button>
          <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-ink/[0.05] pr-1.5 pl-4 focus-within:bg-ink/[0.07]">
            <label htmlFor="stake-amount" className="sr-only">
              Amount in USDC
            </label>
            <input
              id="stake-amount"
              inputMode="decimal"
              autoComplete="off"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none"
            />
            <span className="flex items-center gap-1.5 text-[13px] text-muted">
              <BrandLogo logo={usdcLogo} size={18} className="size-4.5" /> USDC
            </span>
            <button
              type="submit"
              aria-label="Stake"
              disabled={running}
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-opacity disabled:opacity-40"
            >
              <CaretUpIcon size={16} weight="bold" />
            </button>
          </div>
        </div>
        <p className="mt-2 text-center text-xs text-subtle">
          Passkey signs it. No seed phrase, fees sponsored.
        </p>
      </form>
    </div>
  );
}
