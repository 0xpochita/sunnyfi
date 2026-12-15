"use client";

import { FingerprintIcon, ProhibitIcon, SparkleIcon } from "@phosphor-icons/react";
import type { Mandate } from "@sunnyfi/core";
import { useState } from "react";
import { TxLink } from "./tx-link";

interface AgentStudioProps {
  readonly strategy: string;
  readonly mandate: Mandate;
  readonly agentAddress: string;
  readonly expiresLabel: string;
  readonly mockTxHash: string;
}

type Phase = "compiling" | "draft" | "approved";

export function AgentStudio({
  strategy,
  mandate,
  agentAddress,
  expiresLabel,
  mockTxHash,
}: AgentStudioProps) {
  const [text, setText] = useState(strategy);
  const [phase, setPhase] = useState<Phase>("approved");
  const [active, setActive] = useState(mandate.status === "active");

  const compile = () => {
    setPhase("compiling");
    setTimeout(() => setPhase("draft"), 900);
  };

  const summary = [
    { label: "Assets", value: mandate.assets.join(", ") },
    { label: "Max per market", value: `${mandate.maxPerMarket} vouchers` },
    { label: "Max per day", value: `${mandate.maxPerDay} vouchers` },
    { label: "Open markets", value: `up to ${mandate.maxOpenMarkets}` },
    { label: "Time to expiry", value: `at least ${mandate.minHoursToExpiry}h` },
    { label: "Mandate expires", value: expiresLabel },
  ];

  const json = JSON.stringify(
    {
      agent: agentAddress,
      assets: mandate.assets,
      max_per_market: mandate.maxPerMarket,
      max_per_day: mandate.maxPerDay,
      max_open_markets: mandate.maxOpenMarkets,
      min_hours_to_expiry: mandate.minHoursToExpiry,
      expires_at: mandate.expiresAt,
    },
    null,
    2,
  );

  return (
    <div className="space-y-4">
      <section className="rounded-[1.75rem] bg-white p-6 shadow-soft ring-1 ring-ink/[0.06]">
        <label htmlFor="strategy" className="text-lg font-normal tracking-[-0.03em] text-ink">
          Strategy
        </label>
        <p className="mt-1 text-xs text-muted">
          Plain English. The LLM only drafts, the contract enforces.
        </p>
        <textarea
          id="strategy"
          rows={3}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="mt-4 w-full resize-none rounded-2xl bg-surface p-4 text-[15px] leading-relaxed text-ink ring-1 ring-ink/[0.06] outline-none focus:ring-brand-300"
        />
        <button
          type="button"
          onClick={compile}
          disabled={phase === "compiling"}
          className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-white shadow-tactile transition-colors hover:bg-ink/85 disabled:opacity-60"
        >
          <SparkleIcon size={16} weight="fill" />
          {phase === "compiling" ? "Compiling mandate…" : "Compile mandate"}
        </button>
      </section>

      <section
        className={`rounded-[1.75rem] bg-white p-6 shadow-soft ring-1 ring-ink/[0.06] transition-opacity duration-300 ${phase === "compiling" ? "opacity-50" : ""}`}
      >
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-normal tracking-[-0.03em] text-ink">Mandate</h2>
          <span
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${active ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}
          >
            <span
              className={`size-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-rose-500"}`}
            />
            {active
              ? phase === "approved"
                ? "Active on-chain"
                : "Draft, needs approval"
              : "Revoked"}
          </span>
        </header>
        <dl className="mt-5 grid gap-2 sm:grid-cols-2">
          {summary.map((row) => (
            <div key={row.label} className="rounded-2xl bg-surface px-4 py-3">
              <dt className="text-xs text-muted">{row.label}</dt>
              <dd className="mt-0.5 text-sm text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>
        <pre className="mt-4 overflow-x-auto rounded-2xl bg-ink p-4 font-mono text-[12px] leading-relaxed text-brand-100">
          {json}
        </pre>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={phase !== "draft" || !active}
            onClick={() => setPhase("approved")}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-brand-500 px-4 text-sm font-medium text-white shadow-tactile transition-colors hover:bg-brand-600 disabled:opacity-50"
          >
            <FingerprintIcon size={16} />
            Approve with passkey
          </button>
          <button
            type="button"
            onClick={() => setActive((value) => !value)}
            className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${active ? "bg-rose-50 text-rose-700 hover:bg-rose-100" : "bg-ink/[0.06] text-ink hover:bg-ink/10"}`}
          >
            <ProhibitIcon size={16} />
            {active ? "Revoke agent" : "Re-enable agent"}
          </button>
          {phase === "approved" ? (
            <span className="text-xs text-muted">
              mandate.set · <TxLink hash={mockTxHash} />
            </span>
          ) : null}
        </div>
      </section>
    </div>
  );
}
