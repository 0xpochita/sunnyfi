import type { MarketStatus } from "@sunnyfi/core";

const STYLES: Record<MarketStatus, { readonly label: string; readonly dot: string }> = {
  open: { label: "Open", dot: "bg-emerald-500" },
  closing: { label: "Closing soon", dot: "bg-amber-500" },
  resolved: { label: "Resolved", dot: "bg-subtle" },
  void: { label: "Voided, refunded", dot: "bg-subtle" },
};

interface StatusPillProps {
  readonly status: MarketStatus;
}

export function StatusPill({ status }: StatusPillProps) {
  const style = STYLES[status];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
      <span className={`size-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}
