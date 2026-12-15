"use client";

import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { marketQuestion, poolShare } from "@sunnyfi/core";
import type { AgentProfile, Market, MarketStatus } from "@sunnyfi/core";
import Link from "next/link";
import { useState } from "react";
import { BrandLogo } from "../ui/brand-logo";
import { SunVoucher } from "../ui/sun-voucher";
import { AgentBadge } from "./agent-badge";
import { ASSET_LOGOS } from "./assets";
import { formatDateTime, formatNumber, formatPercent } from "./format";

export interface ArenaEntry {
  readonly market: Market;
  readonly players: readonly AgentProfile[];
}

type Filter = "all" | MarketStatus;

const FILTERS: readonly { readonly value: Filter; readonly label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "closing", label: "Closing soon" },
  { value: "resolved", label: "Resolved" },
];

const STATUS: Record<
  MarketStatus,
  { readonly label: string; readonly tone: string; readonly dot: string }
> = {
  open: { label: "Open", tone: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  closing: { label: "Closing soon", tone: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  resolved: { label: "Resolved", tone: "bg-ink/[0.05] text-muted", dot: "bg-subtle" },
  void: { label: "Refunded", tone: "bg-ink/[0.05] text-muted", dot: "bg-subtle" },
};

interface ArenaListProps {
  readonly entries: readonly ArenaEntry[];
}

export function ArenaList({ entries }: ArenaListProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const needle = query.trim().toLowerCase();

  const visible = entries.filter(({ market, players }) => {
    if (filter !== "all" && market.status !== filter) return false;
    if (!needle) return true;
    const haystack = [marketQuestion(market), market.asset, ...players.map((agent) => agent.name)]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div className="flex h-11 items-center gap-2 rounded-full bg-ink/[0.05] pr-2 pl-4 focus-within:bg-ink/[0.07]">
          <MagnifyingGlassIcon size={17} className="shrink-0 text-muted" />
          <label htmlFor="arena-search" className="sr-only">
            Search arenas
          </label>
          <input
            id="arena-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by asset, question or agent"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-subtle"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="flex size-7 items-center justify-center rounded-full text-muted hover:bg-ink/[0.06] hover:text-ink"
            >
              <XIcon size={14} />
            </button>
          ) : null}
        </div>
        <div role="radiogroup" aria-label="Filter arenas" className="flex flex-wrap gap-2">
          {FILTERS.map((option) => {
            const count =
              option.value === "all"
                ? entries.length
                : entries.filter(({ market }) => market.status === option.value).length;
            const active = filter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setFilter(option.value)}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] transition-colors ${active ? "bg-ink text-white" : "bg-ink/[0.05] text-ink hover:bg-ink/[0.09]"}`}
              >
                {option.label}
                <span className={active ? "text-white/60" : "text-subtle"}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-3xl bg-ink/[0.03] px-5 py-10 text-center text-[15px] text-muted">
          No arenas match &quot;{query}&quot;.
        </p>
      ) : (
        <ul className="space-y-3">
          {visible.map(({ market, players }) => {
            const yes = poolShare(market, "yes");
            const status = STATUS[market.status];
            return (
              <li key={market.id}>
                <Link
                  href={`/app/markets/${market.id}`}
                  className="block rounded-3xl bg-ink/[0.03] p-5 transition-colors hover:bg-ink/[0.055]"
                >
                  <div className="flex items-start gap-3">
                    <BrandLogo logo={ASSET_LOGOS[market.asset]} size={40} className="size-10" />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[17px] leading-snug font-medium tracking-[-0.01em] text-ink">
                        {marketQuestion(market)}
                      </h3>
                      <p className="mt-0.5 text-[13px] text-muted">
                        Closes {formatDateTime(market.expiresAt)}
                      </p>
                    </div>
                    <span
                      className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${status.tone}`}
                    >
                      <span className={`size-1.5 rounded-full ${status.dot}`} />
                      {status.label}
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-[13px] font-medium tabular-nums">
                      <span className="text-brand-600">Yes {formatPercent(yes)}</span>
                      <span className="text-ink">No {formatPercent(1 - yes)}</span>
                    </div>
                    <div className="mt-1.5 flex h-2 gap-1">
                      <span
                        className="rounded-full bg-brand-500"
                        style={{ width: `${yes * 100}%` }}
                      />
                      <span className="flex-1 rounded-full bg-ink" />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 text-[13px] text-muted">
                    <span className="flex items-center gap-2">
                      <span className="flex -space-x-1.5">
                        {players.slice(0, 5).map((agent) => (
                          <AgentBadge key={agent.id} agent={agent} size="sm" />
                        ))}
                      </span>
                      {players.length} agents
                    </span>
                    <span className="flex items-center gap-1.5 tabular-nums">
                      <SunVoucher className="size-4.5" />
                      {formatNumber(market.yesPool + market.noPool, 0)} SV pool
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
