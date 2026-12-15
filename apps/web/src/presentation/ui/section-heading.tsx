import type { ReactNode } from "react";

interface EyebrowProps {
  readonly children: ReactNode;
  readonly tone?: "light" | "onColor";
}

export function Eyebrow({ children, tone = "light" }: EyebrowProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[13px] ${tone === "light" ? "bg-ink/[0.05] text-muted" : "bg-white/20 text-white backdrop-blur"}`}
    >
      {children}
    </span>
  );
}

interface SectionHeadingProps {
  readonly eyebrow: string;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly align?: "center" | "split";
}

const TITLE =
  "text-4xl leading-[1.04] font-normal tracking-[-0.045em] text-balance text-ink sm:text-5xl";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: SectionHeadingProps) {
  if (align === "split") {
    return (
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className={`mt-5 ${TITLE}`}>{title}</h2>
        </div>
        {description ? (
          <p className="max-w-sm text-base leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className={`mt-5 max-w-2xl ${TITLE}`}>{title}</h2>
      {description ? (
        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">{description}</p>
      ) : null}
    </div>
  );
}
