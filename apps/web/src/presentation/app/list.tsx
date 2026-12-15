import { CaretRightIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import type { ReactNode } from "react";

interface ListGroupProps {
  readonly title?: string;
  readonly footer?: ReactNode;
  readonly children: ReactNode;
}

export function ListGroup({ title, footer, children }: ListGroupProps) {
  return (
    <section className="space-y-2">
      {title ? <h2 className="px-4 text-[13px] text-muted">{title}</h2> : null}
      <ul className="divide-y divide-ink/[0.06] overflow-hidden rounded-2xl bg-ink/[0.03]">
        {children}
      </ul>
      {footer ? <p className="px-4 text-xs text-subtle">{footer}</p> : null}
    </section>
  );
}

interface ListRowProps {
  readonly label: ReactNode;
  readonly detail?: ReactNode;
  readonly leading?: ReactNode;
  readonly trailing?: ReactNode;
  readonly href?: string;
  readonly external?: boolean;
}

export function ListRow({
  label,
  detail,
  leading,
  trailing,
  href,
  external = false,
}: ListRowProps) {
  const body = (
    <>
      {leading ? <span className="shrink-0">{leading}</span> : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] text-ink">{label}</span>
        {detail ? (
          <span className="mt-0.5 block truncate text-[13px] text-muted">{detail}</span>
        ) : null}
      </span>
      {trailing ? <span className="shrink-0 text-[15px] text-muted">{trailing}</span> : null}
      {href ? <CaretRightIcon size={14} className="shrink-0 text-subtle" /> : null}
    </>
  );
  const className = "flex min-h-14 items-center gap-3 px-4 py-2.5";

  if (!href) return <li className={className}>{body}</li>;
  return (
    <li>
      {external ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className={`${className} transition-colors hover:bg-ink/[0.03]`}
        >
          {body}
        </a>
      ) : (
        <Link href={href} className={`${className} transition-colors hover:bg-ink/[0.03]`}>
          {body}
        </Link>
      )}
    </li>
  );
}
