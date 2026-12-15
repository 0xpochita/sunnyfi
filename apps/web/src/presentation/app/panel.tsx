import type { ReactNode } from "react";

interface PanelProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly title?: ReactNode;
  readonly action?: ReactNode;
}

export function Panel({ children, className = "", title, action }: PanelProps) {
  return (
    <section
      className={`rounded-[1.75rem] bg-white p-6 shadow-soft ring-1 ring-ink/[0.06] ${className}`}
    >
      {title ? (
        <header className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-lg font-normal tracking-[-0.03em] text-ink">{title}</h2>
          {action}
        </header>
      ) : null}
      {children}
    </section>
  );
}
