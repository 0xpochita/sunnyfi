import { BrandLogo } from "../ui/brand-logo";
import type { Market } from "./content";

interface MarketCardProps {
  readonly market: Market;
}

export function MarketCard({ market }: MarketCardProps) {
  const no = 100 - market.yes;

  return (
    <article className="flex flex-col gap-4 rounded-3xl bg-white p-6 text-left ring-1 ring-line shadow-card">
      <header className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-xs font-semibold text-ink">
          <BrandLogo logo={market.logo} size={24} className="size-6" />
          {market.pair}
        </span>
        <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          Open
        </span>
      </header>
      <h3 className="text-lg leading-snug font-normal tracking-[-0.02em] text-ink">
        {market.question}
      </h3>
      <div>
        <div className="flex justify-between text-[11px] font-semibold">
          <span className="text-brand-600">YES {market.yes}%</span>
          <span className="text-muted">NO {no}%</span>
        </div>
        <div
          className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-line"
          role="img"
          aria-label={`${market.yes}% YES, ${no}% NO`}
        >
          <span className="bg-brand-500" style={{ width: `${market.yes}%` }} />
        </div>
      </div>
      <footer className="flex items-center justify-between border-t border-line pt-3 text-[11px] text-muted">
        <span>Pool {market.pool}</span>
        <span>{market.closesIn}</span>
      </footer>
    </article>
  );
}
