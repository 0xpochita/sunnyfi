import { CaretDownIcon, CaretRightIcon, CaretUpIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import type { ReactNode } from "react";

const BUTTON_VARIANTS = {
  primary: "bg-brand-500 text-white shadow-tactile hover:bg-brand-600",
  secondary: "bg-white text-ink shadow-soft ring-1 ring-ink/10 hover:bg-panel",
  dark: "bg-ink text-white shadow-tactile hover:bg-ink/85",
  danger: "bg-white text-rose-600 shadow-soft ring-1 ring-rose-200 hover:bg-rose-50",
} as const;

const BUTTON_SIZES = {
  sm: "h-7 px-2.5 text-xs",
  md: "h-8 px-3 text-[13px]",
  lg: "h-10 px-4 text-sm",
} as const;

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;

export const buttonStyles = (
  variant: ButtonVariant = "secondary",
  size: keyof typeof BUTTON_SIZES = "md",
) =>
  `inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg font-medium whitespace-nowrap transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50 ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]}`;

interface AppLinkProps {
  readonly href: string;
  readonly children: ReactNode;
  readonly variant?: ButtonVariant;
  readonly size?: keyof typeof BUTTON_SIZES;
}

export function AppLink({ href, children, variant = "secondary", size = "md" }: AppLinkProps) {
  return (
    <Link href={href} className={buttonStyles(variant, size)}>
      {children}
    </Link>
  );
}

interface CardProps {
  readonly children: ReactNode;
  readonly className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <section
      className={`rounded-xl bg-white shadow-[0_1px_2px_rgb(28_20_15/0.04)] ring-1 ring-ink/[0.07] ${className}`}
    >
      {children}
    </section>
  );
}

export function CardGroup({ children, className = "" }: CardProps) {
  return <div className={`grid gap-1 rounded-2xl bg-ink/[0.04] p-1 ${className}`}>{children}</div>;
}

interface CardHeaderProps {
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly action?: ReactNode;
}

export function CardHeader({ title, description, action }: CardHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4 border-b border-ink/[0.06] px-4 py-3">
      <div>
        <h3 className="text-[13px] font-medium text-ink">{title}</h3>
        {description ? <p className="mt-0.5 text-xs text-muted">{description}</p> : null}
      </div>
      {action}
    </header>
  );
}

interface SectionTitleProps {
  readonly title: string;
  readonly href?: string;
  readonly linkLabel?: string;
}

export function SectionTitle({ title, href, linkLabel = "View all" }: SectionTitleProps) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-[15px] font-medium tracking-[-0.01em] text-ink">{title}</h2>
      {href ? (
        <Link
          href={href}
          className="flex items-center gap-0.5 text-[13px] text-muted transition-colors hover:text-ink"
        >
          {linkLabel}
          <CaretRightIcon size={12} />
        </Link>
      ) : null}
    </div>
  );
}

const TILE_TONES = {
  brand: "bg-brand-500",
  ink: "bg-ink",
  emerald: "bg-emerald-600",
  sky: "bg-sky-600",
  violet: "bg-violet-500",
  amber: "bg-amber-500",
} as const;

export type TileTone = keyof typeof TILE_TONES;

interface IconTileProps {
  readonly tone: TileTone;
  readonly children: ReactNode;
}

export function IconTile({ tone, children }: IconTileProps) {
  return (
    <span
      className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-white shadow-tactile ${TILE_TONES[tone]}`}
    >
      {children}
    </span>
  );
}

interface DeltaProps {
  readonly value: number;
  readonly label: string;
}

export function Delta({ value, label }: DeltaProps) {
  const flat = value === 0;
  const up = value > 0;
  const tone = flat ? "bg-ink/40" : up ? "bg-emerald-500" : "bg-rose-500";
  const text = flat ? "text-muted" : up ? "text-emerald-700" : "text-rose-600";
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium ${text}`}>
      <span className={`flex size-3.5 items-center justify-center rounded-full text-white ${tone}`}>
        {flat ? (
          <span className="h-0.5 w-1.5 rounded-full bg-white" />
        ) : up ? (
          <CaretUpIcon size={8} weight="bold" />
        ) : (
          <CaretDownIcon size={8} weight="bold" />
        )}
      </span>
      {label}
    </span>
  );
}

interface ChipProps {
  readonly children: ReactNode;
  readonly tone?: "neutral" | "brand" | "success" | "warning" | "danger";
}

const CHIP_TONES = {
  neutral: "bg-ink/[0.05] text-ink/80 ring-ink/[0.06]",
  brand: "bg-brand-50 text-brand-700 ring-brand-100",
  success: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  warning: "bg-amber-50 text-amber-700 ring-amber-100",
  danger: "bg-rose-50 text-rose-700 ring-rose-100",
} as const;

export function Chip({ children, tone = "neutral" }: ChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium ring-1 ${CHIP_TONES[tone]}`}
    >
      {children}
    </span>
  );
}

export const TABLE = {
  wrapper: "overflow-x-auto",
  table: "w-full min-w-[640px] text-left text-[13px]",
  head: "bg-panel text-xs text-muted",
  th: "px-4 py-2.5 font-normal",
  row: "border-t border-ink/[0.06] transition-colors hover:bg-panel/60",
  td: "px-4 py-3 align-middle",
} as const;
