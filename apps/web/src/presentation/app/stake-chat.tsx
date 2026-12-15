"use client";

import { ArrowUpRightIcon, CheckIcon, PlusIcon, XIcon } from "@phosphor-icons/react";
import { projectVoucherOutcome, quoteVouchers } from "@sunnyfi/core";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { BrandLogo } from "../ui/brand-logo";
import type { Logo } from "../ui/brand-logo";
import { SunVoucher } from "../ui/sun-voucher";
import { SunnyMascot } from "../ui/sunny-mascot";
import { depositTask } from "@/wallet/tasks";
import { useChainAction } from "@/wallet/use-chain-action";
import { ActionStatus } from "./action-status";
import { formatNumber, formatPercent } from "./format";
import { InfoTip } from "./info-tip";
import { TxLink } from "./tx-link";

export interface YieldSource {
  readonly name: string;
  readonly logo: Logo;
  readonly apy: number;
  readonly available: boolean;
}

interface StakeChatProps {
  readonly sources: readonly YieldSource[];
  readonly terms: readonly number[];
  readonly winRate: number;
  readonly payoutMultiple: number;
  readonly request: string;
  readonly steps: readonly string[];
  readonly usdcLogo: Logo;
  readonly walletUsdc: number;
}

const STEP_DELAY_MS = 800;
const PRESETS = [100, 250, 500, 1000] as const;
const TESTNET_DAY_MS = 60_000;

const MATURITY = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

const toAmount = (value: string) => Number(value.replaceAll(",", ""));

const formatAmount = (value: number) => formatNumber(value, Number.isInteger(value) ? 0 : 2);

const maturityOf = (termDays: number) =>
  `${MATURITY.format(new Date(Date.now() + termDays * TESTNET_DAY_MS))} UTC`;

const groupStyle = "divide-y divide-ink/[0.06] rounded-3xl bg-ink/[0.04]";
const rowStyle = "flex items-center justify-between gap-4 px-4 py-3 text-[15px]";

export function StakeChat({
  sources,
  terms,
  winRate,
  payoutMultiple,
  request,
  steps,
  usdcLogo,
  walletUsdc,
}: StakeChatProps) {
  const { run, state, ready } = useChainAction();
  const [amount, setAmount] = useState("1000");
  const [term, setTerm] = useState(terms[terms.length - 1] ?? 90);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [staked, setStaked] = useState<{
    readonly principal: number;
    readonly term: number;
  } | null>(null);
  const [progress, setProgress] = useState(0);

  const best = sources.filter((source) => source.available).sort((a, b) => b.apy - a.apy)[0];
  const apy = best?.apy ?? 0;
  const principal = toAmount(amount);
  const valid = Number.isFinite(principal) && principal > 0;
  const quote = quoteVouchers({ principal: valid ? principal : 0, apy, termDays: term });
  const running = staked !== null && (progress < steps.length || state.status === "pending");
  const done = staked !== null && progress >= steps.length && state.status === "done";
  const failed = staked !== null && state.status === "error";
  const fundable = valid && principal <= walletUsdc + 1_000;
  const stakedQuote = quoteVouchers({
    principal: staked?.principal ?? 0,
    apy,
    termDays: staked?.term ?? term,
  });

  const scenarios = [
    { label: "Every prediction misses", winRate: 0 },
    { label: "Sunny's average", winRate },
    { label: "Strong run", winRate: Math.min(1, winRate + 0.16) },
  ].map((scenario) => ({
    ...scenario,
    vouchers: projectVoucherOutcome({
      vouchers: quote.vouchers,
      winRate: scenario.winRate,
      payoutMultiple,
    }),
  }));
  const maxScenario = Math.max(...scenarios.map((scenario) => scenario.vouchers), 1);

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setProgress((value) => value + 1), STEP_DELAY_MS);
    return () => clearTimeout(timer);
  }, [running, progress]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!fundable || running || !ready) return;
    setStaked({ principal, term });
    setProgress(0);
    setOptionsOpen(false);
    void run(depositTask(principal, term));
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5">
      <div className="flex-1 space-y-8 pt-12 pb-8">
        <header className="flex flex-col items-center text-center">
          <SunnyMascot rays className="size-24" />
          <h1 className="mt-3 text-[28px] leading-tight font-medium tracking-[-0.03em] text-ink">
            Sunny
          </h1>
          <p className="mt-1 text-[15px] text-muted">
            Stakes your USDC and plays only with the yield.
          </p>
        </header>

        {staked === null ? (
          <>
            <section className="space-y-2">
              <h2 className="px-4 text-[13px] text-muted">Preview</h2>
              <dl className={groupStyle}>
                <div className={rowStyle}>
                  <dt className="text-ink">You stake</dt>
                  <dd className="flex items-center gap-1.5 text-ink tabular-nums">
                    <BrandLogo logo={usdcLogo} size={18} className="size-4.5" />
                    {valid ? formatAmount(principal) : "0"} USDC
                  </dd>
                </div>
                <div className={rowStyle}>
                  <dt className="flex items-center gap-2 text-ink">
                    {best ? <BrandLogo logo={best.logo} size={20} className="size-5" /> : null}
                    Sunny routes it to {best?.name ?? "the best pool"}
                  </dt>
                  <dd className="text-muted">{formatNumber(apy * 100, 1)}% APY</dd>
                </div>
                <div className={rowStyle}>
                  <dt className="flex items-center gap-2 text-ink">
                    <SunVoucher className="size-5" />
                    Sun Vouchers today
                    <InfoTip label="What are Sun Vouchers?">
                      <strong className="font-medium text-white">Sun Vouchers (SV)</strong> are an
                      advance on the interest your stake is expected to earn, minus a 20% safety
                      buffer. Sunny predicts with them, and correct predictions redeem for real USDC
                      at maturity. They can&apos;t be transferred, and your principal is never used.
                    </InfoTip>
                  </dt>
                  <dd className="flex items-center gap-1.5 font-medium text-brand-600 tabular-nums">
                    <SunVoucher className="size-4.5" />
                    {formatNumber(quote.vouchers)} SV
                  </dd>
                </div>
                <div className={rowStyle}>
                  <dt className="text-ink">Back on {maturityOf(term)}</dt>
                  <dd className="flex items-center gap-1.5 text-ink tabular-nums">
                    <BrandLogo logo={usdcLogo} size={18} className="size-4.5" />
                    {valid ? formatAmount(principal) : "0"} USDC
                  </dd>
                </div>
              </dl>
            </section>

            <section className="space-y-2">
              <h2 className="px-4 text-[13px] text-muted">
                Simulation · what your vouchers could become
              </h2>
              <ul className={groupStyle}>
                {scenarios.map((scenario) => (
                  <li key={scenario.label} className="space-y-2 px-4 py-3">
                    <div className="flex items-center justify-between gap-4 text-[15px]">
                      <span className="text-ink">
                        {scenario.label}
                        <span className="ml-2 text-[13px] text-subtle">
                          {formatPercent(scenario.winRate)} hit rate
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5 text-ink tabular-nums">
                        <SunVoucher className="size-4.5" />
                        {formatNumber(scenario.vouchers)} SV
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-ink/[0.06]">
                      <div
                        className="h-full rounded-full bg-brand-500 transition-[width] duration-500"
                        style={{ width: `${(scenario.vouchers / maxScenario) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <p className="px-4 text-xs text-subtle">
                In every case your {valid ? formatAmount(principal) : "0"} USDC comes back in full.
                Illustrative, not a promise.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="px-4 text-[13px] text-muted">Yield sources Sunny compares</h2>
              <ul className="flex flex-wrap gap-2">
                {sources.map((source) => {
                  const picked = source.name === best?.name;
                  return (
                    <li
                      key={source.name}
                      className={`flex items-center gap-2 rounded-full py-1.5 pr-3.5 pl-1.5 text-[13px] ${picked ? "bg-brand-50 text-brand-700" : "bg-ink/[0.04] text-muted"}`}
                    >
                      <BrandLogo logo={source.logo} size={22} className="size-5.5" />
                      {source.name}
                      <span className="tabular-nums">
                        {source.available ? `${formatNumber(source.apy * 100, 1)}%` : "soon"}
                      </span>
                      {picked ? <CheckIcon size={13} weight="bold" /> : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          </>
        ) : (
          <div className="space-y-5">
            <p className="ml-auto w-fit max-w-[80%] rounded-3xl bg-ink px-4 py-2.5 text-[15px] text-white">
              Stake {formatAmount(staked.principal)} USDC for {staked.term} days. {request}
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
                    Done. You have <SunVoucher className="mx-0.5 inline size-4.5 align-[-3px]" />{" "}
                    <strong className="font-medium">
                      {formatNumber(stakedQuote.vouchers)} Sun Vouchers
                    </strong>{" "}
                    to play with today. Your {formatAmount(staked.principal)} USDC comes back on{" "}
                    {maturityOf(staked.term)}.
                  </p>
                  <dl className={groupStyle}>
                    <div className={rowStyle}>
                      <dt className="flex items-center gap-2 text-ink">
                        {best ? <BrandLogo logo={best.logo} size={20} className="size-5" /> : null}
                        {best?.name}
                      </dt>
                      <dd className="text-muted">{formatNumber(apy * 100, 1)}% APY</dd>
                    </div>
                    <div className={rowStyle}>
                      <dt className="text-ink">Term</dt>
                      <dd className="text-muted">{staked.term} days</dd>
                    </div>
                    <div className={rowStyle}>
                      <dt className="text-ink">Transaction</dt>
                      <dd>{state.status === "done" ? <TxLink hash={state.hash} /> : null}</dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    onClick={() => setStaked(null)}
                    className="rounded-full bg-ink/[0.05] px-3.5 py-1.5 text-[13px] text-ink transition-colors hover:bg-ink/[0.09]"
                  >
                    Stake again
                  </button>
                </div>
              </div>
            ) : null}
            {failed ? (
              <div className="flex flex-col items-center gap-3 text-[13px]">
                <ActionStatus state={state} />
                <button
                  type="button"
                  onClick={() => setStaked(null)}
                  className="rounded-full bg-ink/[0.05] px-3.5 py-1.5 text-[13px] text-ink transition-colors hover:bg-ink/[0.09]"
                >
                  Try again
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>

      <form
        onSubmit={submit}
        className="sticky bottom-0 space-y-2 bg-gradient-to-t from-white via-white to-white/0 pt-4 pb-6"
      >
        {optionsOpen ? (
          <div className="flex flex-wrap items-center gap-2 rounded-3xl bg-ink/[0.04] p-2">
            <span className="px-2 text-[13px] text-muted">Term</span>
            <div
              role="radiogroup"
              aria-label="Term"
              className="flex gap-1 rounded-full bg-white p-0.5"
            >
              {terms.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={term === option}
                  onClick={() => setTerm(option)}
                  className={`h-8 rounded-full px-3.5 text-[13px] transition-colors ${term === option ? "bg-ink text-white" : "text-muted hover:text-ink"}`}
                >
                  {option} days
                </button>
              ))}
            </div>
            <span className="ml-auto pr-2 text-xs text-subtle">Locked until maturity</span>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(String(preset))}
                className={`rounded-full px-3.5 py-1.5 text-[13px] transition-colors ${principal === preset ? "bg-ink text-white" : "bg-ink/[0.05] text-ink hover:bg-ink/[0.09]"}`}
              >
                {formatNumber(preset, 0)} USDC
              </button>
            ))}
          </div>
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={optionsOpen ? "Close options" : "Stake options"}
            aria-expanded={optionsOpen}
            onClick={() => setOptionsOpen((value) => !value)}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ink/[0.05] text-ink transition-colors hover:bg-ink/[0.09]"
          >
            {optionsOpen ? <XIcon size={16} /> : <PlusIcon size={18} />}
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
              <BrandLogo logo={usdcLogo} size={18} className="size-4.5" /> USDC · {term}d
            </span>
            <button
              type="submit"
              aria-label="Stake"
              disabled={!fundable || running || !ready}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-opacity disabled:opacity-40"
            >
              <ArrowUpRightIcon size={18} weight="bold" />
            </button>
          </div>
        </div>
        <p className="text-center text-xs text-subtle">
          {ready
            ? `Your testnet burner wallet signs it. ${formatNumber(walletUsdc, 0)} USDC in wallet, the faucet tops up 1,000 per hour.`
            : "Creating your testnet wallet…"}
        </p>
      </form>
    </div>
  );
}
