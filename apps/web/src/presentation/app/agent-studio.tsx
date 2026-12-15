"use client";

import { FingerprintIcon, ProhibitIcon, SparkleIcon } from "@phosphor-icons/react";
import type { Mandate } from "@sunnyfi/core";
import { useState } from "react";
import { Card, CardHeader, Chip, buttonStyles } from "./kit";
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

  const rows = [
    { field: "assets", label: "Assets", value: mandate.assets.join(", ") },
    { field: "max_per_market", label: "Max per market", value: `${mandate.maxPerMarket} SV` },
    { field: "max_per_day", label: "Max per day", value: `${mandate.maxPerDay} SV` },
    { field: "max_open_markets", label: "Open markets", value: `up to ${mandate.maxOpenMarkets}` },
    {
      field: "min_hours_to_expiry",
      label: "Time to expiry",
      value: `at least ${mandate.minHoursToExpiry}h`,
    },
    { field: "expires_at", label: "Mandate expires", value: expiresLabel },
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

  const status = !active ? (
    <Chip tone="danger">Revoked</Chip>
  ) : phase === "approved" ? (
    <Chip tone="success">Active on-chain</Chip>
  ) : (
    <Chip tone="warning">Draft, needs approval</Chip>
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader
          title="Strategy"
          description="Plain English. The LLM only drafts, the contract enforces."
        />
        <div className="space-y-3 p-4">
          <label htmlFor="strategy" className="sr-only">
            Strategy
          </label>
          <textarea
            id="strategy"
            rows={3}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="w-full resize-none rounded-lg bg-panel p-3 text-[13px] leading-relaxed text-ink ring-1 ring-ink/[0.08] outline-none focus:ring-brand-300"
          />
          <button
            type="button"
            onClick={compile}
            disabled={phase === "compiling"}
            className={buttonStyles("dark")}
          >
            <SparkleIcon size={14} weight="fill" />
            {phase === "compiling" ? "Compiling mandate…" : "Compile mandate"}
          </button>
        </div>
      </Card>

      <Card className={`transition-opacity ${phase === "compiling" ? "opacity-50" : ""}`}>
        <CardHeader
          title="Mandate"
          description="Every field is enforced by the mandate contract on every prediction"
          action={status}
        />
        <table className="w-full text-left text-[13px]">
          <tbody>
            {rows.map((row) => (
              <tr key={row.field} className="border-b border-ink/[0.06] last:border-0">
                <td className="px-4 py-2.5 text-muted">{row.label}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-subtle">{row.field}</td>
                <td className="px-4 py-2.5 text-right text-ink">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="border-t border-ink/[0.06] p-4">
          <pre className="overflow-x-auto rounded-lg bg-ink p-3 font-mono text-[12px] leading-relaxed text-brand-100">
            {json}
          </pre>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={phase !== "draft" || !active}
              onClick={() => setPhase("approved")}
              className={buttonStyles("primary")}
            >
              <FingerprintIcon size={14} /> Approve with passkey
            </button>
            <button
              type="button"
              onClick={() => setActive((value) => !value)}
              className={buttonStyles(active ? "danger" : "secondary")}
            >
              <ProhibitIcon size={14} /> {active ? "Revoke agent" : "Re-enable agent"}
            </button>
            {phase === "approved" && active ? (
              <span className="text-xs text-muted">
                mandate.set · <TxLink hash={mockTxHash} />
              </span>
            ) : null}
          </div>
        </div>
      </Card>
    </div>
  );
}
