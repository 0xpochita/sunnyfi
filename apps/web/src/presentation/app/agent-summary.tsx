import type { Account, AgentProfile } from "@sunnyfi/core";
import { ButtonLink } from "../ui/button-link";
import { SunnyMascot } from "../ui/sunny-mascot";
import { formatPercent, formatSigned } from "./format";

interface AgentSummaryProps {
  readonly agent: AgentProfile;
  readonly account: Account;
}

export function AgentSummary({ agent, account }: AgentSummaryProps) {
  const { mandate } = account;
  const chips = [
    mandate.assets.join(", "),
    `max ${mandate.maxPerMarket} per market`,
    `max ${mandate.maxPerDay} per day`,
    `≥ ${mandate.minHoursToExpiry}h to expiry`,
  ];

  return (
    <section className="relative overflow-hidden rounded-[1.75rem] bg-[image:var(--gradient-glow)] p-6 ring-1 ring-white">
      <div className="absolute -top-10 -right-10 size-48 rounded-full bg-white/50 blur-3xl" />
      <div className="relative flex items-center gap-4">
        <SunnyMascot rays className="size-20 drop-shadow-[0_12px_20px_rgb(242_104_44/0.35)]" />
        <div>
          <span className="flex items-center gap-1.5 text-xs text-emerald-700">
            <span className="size-2 rounded-full bg-emerald-500" />
            {mandate.status === "active" ? "Mandate active" : "Revoked"}
          </span>
          <h2 className="mt-1 text-2xl font-normal tracking-[-0.04em] text-ink">{agent.name}</h2>
          <p className="text-xs text-muted">
            {formatPercent(agent.winRate)} win rate · {formatSigned(agent.pnl)} SV
          </p>
        </div>
      </div>
      <ul className="relative mt-5 flex flex-wrap gap-1.5">
        {chips.map((chip) => (
          <li key={chip} className="rounded-full bg-white/80 px-3 py-1 text-xs text-ink">
            {chip}
          </li>
        ))}
      </ul>
      <div className="relative mt-5">
        <ButtonLink href="/app/agent" size="sm" variant="dark">
          Manage agent
        </ButtonLink>
      </div>
    </section>
  );
}
