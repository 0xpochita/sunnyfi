import type { ReactNode } from "react";
import { Eyebrow } from "../ui/section-heading";

interface PageHeaderProps {
  readonly eyebrow: string;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly actions?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-4 text-4xl leading-[1.05] font-normal tracking-[-0.045em] text-balance text-ink sm:text-[44px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
