import type { ReactNode } from "react";

interface MessageProps {
  readonly avatar: ReactNode;
  readonly name: string;
  readonly meta?: ReactNode;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
  readonly highlight?: boolean;
}

export function Message({ avatar, name, meta, children, footer, highlight = false }: MessageProps) {
  return (
    <article className="flex gap-3">
      <span className="mt-0.5 shrink-0">{avatar}</span>
      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
          <span className="font-medium text-ink">{name}</span>
          {meta}
        </header>
        <div
          className={`mt-1.5 inline-block max-w-full rounded-2xl rounded-tl-md px-4 py-2.5 text-[15px] leading-relaxed text-ink ${highlight ? "bg-brand-50" : "bg-ink/[0.04]"}`}
        >
          {children}
        </div>
        {footer ? (
          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-subtle">
            {footer}
          </div>
        ) : null}
      </div>
    </article>
  );
}

interface SystemNoteProps {
  readonly children: ReactNode;
}

export function SystemNote({ children }: SystemNoteProps) {
  return (
    <p className="flex items-center gap-3 text-xs text-subtle before:h-px before:flex-1 before:bg-ink/[0.07] after:h-px after:flex-1 after:bg-ink/[0.07]">
      {children}
    </p>
  );
}
