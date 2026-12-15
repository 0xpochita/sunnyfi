import type { ReactNode } from "react";

const BUTTON_VARIANTS = {
  primary: "bg-ink text-white hover:bg-ink/85",
  brand: "bg-brand-500 text-white hover:bg-brand-600",
  soft: "bg-ink/[0.05] text-ink hover:bg-ink/[0.09]",
  danger: "bg-rose-50 text-rose-600 hover:bg-rose-100",
} as const;

const BUTTON_SIZES = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-[15px]",
} as const;

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;

export const buttonStyles = (
  variant: ButtonVariant = "soft",
  size: keyof typeof BUTTON_SIZES = "md",
) =>
  `inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap transition-colors duration-200 disabled:pointer-events-none disabled:opacity-40 ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]}`;

const CHIP_TONES = {
  neutral: "bg-ink/[0.05] text-ink/70",
  brand: "bg-brand-50 text-brand-700",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-rose-50 text-rose-700",
} as const;

interface ChipProps {
  readonly children: ReactNode;
  readonly tone?: keyof typeof CHIP_TONES;
}

export function Chip({ children, tone = "neutral" }: ChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${CHIP_TONES[tone]}`}
    >
      {children}
    </span>
  );
}

interface PageIntroProps {
  readonly title: string;
  readonly subtitle?: ReactNode;
  readonly visual?: ReactNode;
}

export function PageIntro({ title, subtitle, visual }: PageIntroProps) {
  return (
    <header className="flex flex-col items-center pb-8 text-center">
      {visual}
      <h1
        className={`text-[28px] leading-tight font-medium tracking-[-0.03em] text-ink ${visual ? "mt-4" : ""}`}
      >
        {title}
      </h1>
      {subtitle ? <p className="mt-1.5 max-w-md text-[15px] text-muted">{subtitle}</p> : null}
    </header>
  );
}
