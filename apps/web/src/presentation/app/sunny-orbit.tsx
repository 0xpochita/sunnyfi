import { BrandLogo } from "../ui/brand-logo";
import type { Logo } from "../ui/brand-logo";
import { SunnyMascot } from "../ui/sunny-mascot";

const POSITIONS = ["top-1 left-2", "top-8 right-0", "bottom-6 left-0", "bottom-0 right-4"] as const;

interface SunnyOrbitProps {
  readonly logos: readonly Logo[];
}

export function SunnyOrbit({ logos }: SunnyOrbitProps) {
  return (
    <div className="relative flex h-44 w-64 items-center justify-center">
      <div
        aria-hidden
        className="absolute inset-6 rounded-full bg-[radial-gradient(circle,var(--color-brand-100),transparent_70%)]"
      />
      {logos.slice(0, POSITIONS.length).map((logo, index) => (
        <span
          key={logo.name}
          className={`absolute flex size-11 animate-float items-center justify-center rounded-full bg-white p-2 shadow-float ring-1 ring-ink/5 ${POSITIONS[index]}`}
          style={{ animationDelay: `${index * -1.4}s` }}
        >
          <BrandLogo logo={logo} size={28} className="size-full" />
        </span>
      ))}
      <SunnyMascot
        rays
        className="relative size-32 drop-shadow-[0_16px_28px_rgb(242_104_44/0.3)]"
      />
    </div>
  );
}
