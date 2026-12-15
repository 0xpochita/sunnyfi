import type { Side } from "@sunnyfi/core";

interface SidePillProps {
  readonly side: Side;
}

export function SidePill({ side }: SidePillProps) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${side === "yes" ? "bg-brand-500 text-white" : "bg-ink text-white"}`}
    >
      {side === "yes" ? "Yes" : "No"}
    </span>
  );
}
