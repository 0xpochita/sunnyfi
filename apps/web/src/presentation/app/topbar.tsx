import type { ReactNode } from "react";

interface TopbarProps {
  readonly title: string;
  readonly icon: ReactNode;
  readonly crumbs?: readonly string[];
  readonly actions?: ReactNode;
}

export function Topbar({ title, icon, crumbs = [], actions }: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-ink/[0.06] bg-canvas/85 px-5 py-2.5 backdrop-blur-md lg:px-6">
      <div className="flex min-w-0 items-center gap-2 text-[15px] font-medium text-ink">
        <span className="text-ink/70">{icon}</span>
        {crumbs.map((crumb) => (
          <span key={crumb} className="hidden items-center gap-2 font-normal text-muted sm:flex">
            {crumb}
            <span className="text-subtle">/</span>
          </span>
        ))}
        <h1 className="truncate">{title}</h1>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
