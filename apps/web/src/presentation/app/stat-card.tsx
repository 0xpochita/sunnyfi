import type { ReactNode } from "react";

interface StatCardProps {
  readonly label: string;
  readonly value: ReactNode;
  readonly hint: ReactNode;
  readonly icon: ReactNode;
}

export function StatCard({ label, value, hint, icon }: StatCardProps) {
  return (
    <article className="rounded-[1.75rem] bg-white p-5 shadow-soft ring-1 ring-ink/[0.06]">
      <div className="flex items-center justify-between text-[13px] text-muted">
        {label}
        <span className="flex size-8 items-center justify-center rounded-full bg-brand-50 text-brand-500">
          {icon}
        </span>
      </div>
      <p className="mt-4 text-[34px] leading-none font-normal tracking-[-0.045em] text-ink tabular-nums">
        {value}
      </p>
      <p className="mt-2 text-xs text-muted">{hint}</p>
    </article>
  );
}
