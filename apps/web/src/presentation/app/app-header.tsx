"use client";

import {
  ChartLineUpIcon,
  FingerprintIcon,
  HandCoinsIcon,
  HouseIcon,
  ScrollIcon,
  ShieldCheckIcon,
  SunIcon,
  TrophyIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SunnyMascot } from "../ui/sunny-mascot";
import { formatNumber } from "./format";

interface AppNavItem {
  readonly label: string;
  readonly href: string;
  readonly icon: Icon;
}

const APP_NAV: readonly AppNavItem[] = [
  { label: "Overview", href: "/app", icon: HouseIcon },
  { label: "Stake", href: "/app/stake", icon: HandCoinsIcon },
  { label: "Markets", href: "/app/markets", icon: ChartLineUpIcon },
  { label: "My agent", href: "/app/agent", icon: SunIcon },
  { label: "Feed", href: "/app/feed", icon: ScrollIcon },
  { label: "Leaderboard", href: "/app/leaderboard", icon: TrophyIcon },
  { label: "Solvency", href: "/app/solvency", icon: ShieldCheckIcon },
];

const isActive = (pathname: string, href: string) =>
  href === "/app" ? pathname === href : pathname.startsWith(href);

interface AppHeaderProps {
  readonly owner: string;
  readonly vouchers: number;
}

export function AppHeader({ owner, vouchers }: AppHeaderProps) {
  const pathname = usePathname();

  return (
    <header className="fixed inset-x-0 top-3 z-50 flex justify-center px-4">
      <div className="flex w-full max-w-6xl items-center gap-2 rounded-full bg-white/90 p-1.5 pl-3 shadow-[0_8px_30px_rgb(90_40_10/0.12)] ring-1 ring-ink/[0.07] backdrop-blur-md">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 pr-2 text-lg font-medium tracking-[-0.03em] text-ink"
        >
          <SunnyMascot rays className="size-9" />
          <span className="hidden sm:inline">Sunnyfi</span>
        </Link>
        <nav aria-label="App" className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto">
          {APP_NAV.map((item) => {
            const active = isActive(pathname, item.href);
            const NavIcon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-sm transition-colors duration-300 ${active ? "bg-brand-50 text-brand-700" : "text-ink/70 hover:bg-ink/5 hover:text-ink"}`}
              >
                <NavIcon size={16} weight={active ? "fill" : "regular"} />
                <span className="hidden lg:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-surface py-1.5 pr-3 pl-1.5 text-sm text-ink md:flex">
          <SunnyMascot className="size-5" />
          <span className="tabular-nums">{formatNumber(vouchers)}</span>
          <span className="text-muted">SV</span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-ink py-2 pr-3.5 pl-2.5 text-sm text-white shadow-tactile">
          <FingerprintIcon size={16} />
          <span className="font-mono text-xs">{owner}</span>
        </span>
      </div>
    </header>
  );
}
