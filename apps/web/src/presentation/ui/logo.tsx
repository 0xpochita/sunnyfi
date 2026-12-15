import { SunnyMascot } from "./sunny-mascot";

interface LogoProps {
  readonly tone?: "light" | "dark";
}

export function Logo({ tone = "dark" }: LogoProps) {
  return (
    <a
      href="#top"
      className={`flex items-center gap-2 text-[17px] font-medium tracking-[-0.03em] ${tone === "light" ? "text-white" : "text-ink"}`}
    >
      <SunnyMascot rays className="size-9" />
      Sunnyfi
    </a>
  );
}
