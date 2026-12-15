"use client";

import { quoteVouchers } from "@sunnyfi/core";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { CheckIcon, LoaderIcon, SparkleIcon } from "../ui/icons";
import type { AgentCheck } from "./content";
import { SunnyMascot } from "../ui/sunny-mascot";

const STEP_DELAY_MS = 900;
const WAVE_HEIGHTS = ["h-2", "h-4", "h-6", "h-3", "h-5", "h-2.5", "h-4"] as const;

interface AgentConsoleProps {
  readonly agent: string;
  readonly apy: number;
  readonly termDays: number;
  readonly defaultAmount: string;
  readonly request: string;
  readonly checks: readonly AgentCheck[];
  readonly summary: string;
  readonly suggestions: readonly string[];
}

type CheckState = "done" | "active" | "pending";

const CHECK_STYLES: Record<CheckState, string> = {
  done: "bg-emerald-50 text-emerald-600",
  active: "bg-brand-50 text-brand-500",
  pending: "bg-surface text-subtle",
};

const toAmount = (value: string) => Number(value.replaceAll(",", ""));

const formatNumber = (value: number, digits: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export function AgentConsole({
  agent,
  apy,
  termDays,
  defaultAmount,
  request,
  checks,
  summary,
  suggestions,
}: AgentConsoleProps) {
  const [amount, setAmount] = useState(defaultAmount);
  const [stakedAmount, setStakedAmount] = useState(toAmount(defaultAmount));
  const [progress, setProgress] = useState(checks.length);
  const running = progress < checks.length;
  const quote = quoteVouchers({ principal: stakedAmount, apy, termDays });

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setProgress((current) => current + 1), STEP_DELAY_MS);
    return () => clearTimeout(timer);
  }, [progress, running]);

  const stake = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = toAmount(amount);
    if (!Number.isFinite(next) || next <= 0) return;
    setStakedAmount(next);
    setProgress(0);
  };

  const stateOf = (index: number): CheckState => {
    if (index < progress) return "done";
    if (index === progress && running) return "active";
    return "pending";
  };

  return (
    <div className="grid gap-3 p-3 text-left md:grid-cols-[1fr_1.15fr] md:p-4">
      <div className="flex flex-col gap-3">
        <div className="relative flex flex-1 flex-col items-center overflow-hidden rounded-[1.75rem] bg-[image:var(--gradient-glow)] px-3 pt-8 pb-3 ring-1 ring-white">
          <div className="absolute -top-16 left-1/2 size-56 -translate-x-1/2 rounded-full bg-white/50 blur-3xl" />
          <SunnyMascot
            rays
            className="relative size-36 drop-shadow-[0_18px_30px_rgb(242_104_44/0.35)]"
          />
          <span
            aria-live="polite"
            className="relative mt-4 flex items-center gap-2 rounded-full bg-white/85 px-3 py-1.5 text-xs font-medium text-ink shadow-float"
          >
            <span
              className={`size-2 rounded-full ${running ? "animate-pulse bg-brand-500" : "bg-emerald-500"}`}
            />
            {running ? `${agent} is finding yield…` : `${agent} is on it`}
          </span>
          <div className="relative mt-4 w-full rounded-[1.4rem] bg-white p-4 shadow-card">
            <div className="flex items-center justify-between text-[13px] text-muted">
              <span>How {agent} checked</span>
              <span className="text-ink">
                {progress} / {checks.length}
              </span>
            </div>
            <ol className="mt-3 space-y-3">
              {checks.map((check, index) => {
                const state = stateOf(index);
                return (
                  <li key={check.title} className="flex items-start gap-3">
                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${CHECK_STYLES[state]}`}
                    >
                      {state === "active" ? (
                        <LoaderIcon className="size-4 animate-spin" />
                      ) : (
                        <CheckIcon className="size-4" />
                      )}
                    </span>
                    <span className={state === "pending" ? "opacity-50" : ""}>
                      <span className="block text-sm font-medium text-ink">{check.title}</span>
                      <span className="block text-xs text-muted">{check.detail}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
        <span className="mx-auto flex items-center gap-3 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink shadow-float">
          <span aria-hidden className="flex items-center gap-0.5">
            {WAVE_HEIGHTS.map((height, index) => (
              <span
                key={`${height}-${index}`}
                className={`w-1 rounded-full ${height} ${index % 2 === 0 ? "bg-brand-300" : "bg-brand-500"}`}
              />
            ))}
          </span>
          Talk to {agent}
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2 text-xs font-medium">
          <span className="rounded-full bg-white px-3 py-1.5 text-ink shadow-float">
            You · {formatNumber(stakedAmount, 0)} USDC
          </span>
          <span className="rounded-full bg-brand-100 px-3 py-1.5 text-brand-700">
            {termDays}-day term
          </span>
        </div>
        <p className="ml-auto max-w-[85%] rounded-2xl rounded-tr-md bg-white px-4 py-3 text-sm text-ink shadow-float">
          {request}
        </p>
        <div className="rounded-[1.4rem] bg-white p-5 shadow-card">
          <span className="flex items-center gap-2 text-[13px] font-medium text-muted">
            <span className="flex size-6 items-center justify-center rounded-lg bg-[image:var(--gradient-sunset)] text-white">
              <SparkleIcon className="size-3.5" />
            </span>
            {agent} AI
          </span>
          <p className="mt-3 text-sm text-muted">Your Sun Vouchers are ready</p>
          <p
            className={`text-6xl font-normal tracking-[-0.05em] text-ink tabular-nums transition-opacity ${running ? "opacity-30" : ""}`}
          >
            {formatNumber(quote.vouchers, 2)}
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
            <span className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-emerald-700">
              <CheckIcon className="size-3.5" /> Blend {formatNumber(apy * 100, 1)}%
            </span>
            <span className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-emerald-700">
              <CheckIcon className="size-3.5" /> Mandate set
            </span>
            <span className="flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1.5 text-brand-700">
              <LoaderIcon className={`size-3.5 ${running ? "animate-spin" : ""}`} /> 2 predictions
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink">
            {running ? "Comparing pools and checking your mandate…" : summary}
          </p>
          <p className="mt-3 text-[11px] text-subtle">
            Illustrative quote at {formatNumber(apy * 100, 1)}% APY · testnet
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <span
              key={suggestion}
              className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-ink shadow-float"
            >
              <SparkleIcon className="size-3 text-brand-500" />
              {suggestion}
            </span>
          ))}
        </div>
        <form
          onSubmit={stake}
          className="mt-auto flex items-center gap-2 rounded-full bg-white p-1.5 pl-4 shadow-card ring-1 ring-brand-100 focus-within:ring-brand-300"
        >
          <label htmlFor="stake-amount" className="sr-only">
            Amount to stake in USDC
          </label>
          <input
            id="stake-amount"
            inputMode="decimal"
            autoComplete="off"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="w-full min-w-0 bg-transparent text-sm font-medium text-ink outline-none placeholder:text-subtle"
            placeholder="Amount"
          />
          <span className="text-xs font-semibold text-muted">USDC</span>
          <button
            type="submit"
            disabled={running}
            className="h-9 shrink-0 rounded-full bg-brand-500 px-5 text-sm font-medium text-white shadow-tactile transition-colors hover:bg-brand-600 disabled:opacity-60"
          >
            {running ? "Staking…" : "Stake"}
          </button>
        </form>
      </div>
    </div>
  );
}
