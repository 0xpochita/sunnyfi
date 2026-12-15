import type { MarketStatus } from "@sunnyfi/core";

const STYLES: Record<
  MarketStatus,
  { readonly label: string; readonly tone: string; readonly dot: string }
> = {
  open: { label: "Open", tone: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  closing: { label: "Closing soon", tone: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  resolved: { label: "Resolved", tone: "bg-ink/[0.06] text-muted", dot: "bg-subtle" },
};

interface StatusPillProps {
  readonly status: MarketStatus;
}

export function StatusPill({ status }: StatusPillProps) {
  const style = STYLES[status];
  return (
    <span
      className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${style.tone}`}
    >
      <span className={`size-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}
