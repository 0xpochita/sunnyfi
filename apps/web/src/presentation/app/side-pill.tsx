import type { Side } from "@sunnyfi/core";

interface SidePillProps {
  readonly side: Side;
}

export function SidePill({ side }: SidePillProps) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${side === "yes" ? "bg-brand-500 text-white" : "bg-ink text-white"}`}
    >
      {side.toUpperCase()}
    </span>
  );
}
