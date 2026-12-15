import Link from "next/link";
import type { ReactNode } from "react";

const VARIANTS = {
  primary: "bg-brand-500 text-white shadow-tactile hover:bg-brand-600",
  secondary: "bg-ink/[0.06] text-ink hover:bg-ink/10",
  ghost: "bg-white text-ink shadow-soft ring-1 ring-ink/5 hover:bg-surface",
  dark: "bg-ink text-white shadow-tactile hover:bg-ink/85",
} as const;

const SIZES = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[15px]",
} as const;

interface ButtonLinkProps {
  readonly href: string;
  readonly children: ReactNode;
  readonly variant?: keyof typeof VARIANTS;
  readonly size?: keyof typeof SIZES;
}

export function ButtonLink({ href, children, variant = "primary", size = "md" }: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition-[background-color,transform] duration-300 ease-out-expo active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${VARIANTS[variant]} ${SIZES[size]}`}
    >
      {children}
    </Link>
  );
}
