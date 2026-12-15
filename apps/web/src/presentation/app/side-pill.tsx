import type { Side } from "@sunnyfi/core";

interface SidePillProps {
  readonly side: Side;
}

export function SidePill({ side }: SidePillProps) {
  return (
    <span
      className={`inline-flex rounded-md px-1.5 py-0.5 text-[11px] font-medium ring-1 ${side === "yes" ? "bg-brand-50 text-brand-700 ring-brand-100" : "bg-ink/[0.05] text-ink ring-ink/10"}`}
    >
      {side === "yes" ? "Yes" : "No"}
    </span>
  );
}
