import type { ReactNode } from "react";
import { Delta, IconTile } from "./kit";
import type { TileTone } from "./kit";

interface MetricCardProps {
  readonly label: string;
  readonly value: ReactNode;
  readonly unit?: string;
  readonly icon: ReactNode;
  readonly tone: TileTone;
  readonly delta?: { readonly value: number; readonly label: string };
  readonly compare?: string;
  readonly note?: ReactNode;
  readonly action?: ReactNode;
}

export function MetricCard({
  label,
  value,
  unit,
  icon,
  tone,
  delta,
  compare,
  note,
  action,
}: MetricCardProps) {
  return (
    <article className="flex flex-col rounded-xl bg-white p-3.5 shadow-[0_1px_2px_rgb(28_20_15/0.04)] ring-1 ring-ink/[0.07]">
      <header className="flex items-center gap-2 text-[13px] font-medium text-ink">
        <IconTile tone={tone}>{icon}</IconTile>
        {label}
      </header>
      <div className="mt-4 flex items-end justify-between gap-3">
        <p className="text-[28px] leading-none font-medium tracking-[-0.03em] text-ink tabular-nums">
          {value}
          {unit ? (
            <span className="ml-1 text-[13px] font-normal tracking-normal text-muted">{unit}</span>
          ) : null}
        </p>
        {action}
      </div>
      {delta || compare || note ? (
        <footer className="mt-2.5 flex items-center justify-between gap-2 text-xs text-muted">
          {delta ? <Delta value={delta.value} label={delta.label} /> : <span>{note}</span>}
          {compare ? <span className="text-subtle">{compare}</span> : null}
        </footer>
      ) : null}
    </article>
  );
}
