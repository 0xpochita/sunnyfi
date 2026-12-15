"use client";

import type { ComponentType } from "react";
import {
  ArenasTile,
  FeedTile,
  HomeTile,
  LeaderboardTile,
  NewStakeTile,
  ReservesTile,
} from "../ui/app-icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "../ui/brand-logo";
import type { Logo } from "../ui/brand-logo";
import { SunnyMascot } from "../ui/sunny-mascot";
import { useWallet } from "@/wallet/wallet-provider";

export interface SidebarArena {
  readonly id: string;
  readonly label: string;
  readonly logo: Logo;
}

interface NavItem {
  readonly label: string;
  readonly href: string;
  readonly icon: ComponentType<{ readonly className?: string }>;
}

const NAV: readonly NavItem[] = [
  { label: "Home", href: "/app", icon: HomeTile },
  { label: "Arenas", href: "/app/markets", icon: ArenasTile },
  { label: "Feed", href: "/app/feed", icon: FeedTile },
  { label: "Leaderboard", href: "/app/leaderboard", icon: LeaderboardTile },
  { label: "Reserves", href: "/app/reserves", icon: ReservesTile },
];

const isActive = (pathname: string, href: string) =>
  href === "/app" ? pathname === href : pathname.startsWith(href);

const rowStyle = (active: boolean) =>
  `flex h-9 items-center gap-2.5 rounded-xl px-2.5 text-sm transition-colors ${active ? "bg-ink/[0.06] text-ink" : "text-ink/70 hover:bg-ink/[0.04] hover:text-ink"}`;

interface SidebarProps {
  readonly arenas: readonly SidebarArena[];
}

const WALLET_LABELS = {
  loading: "Opening wallet…",
  creating: "Creating testnet wallet…",
  error: "Wallet unavailable",
} as const;

export function Sidebar({ arenas }: SidebarProps) {
  const pathname = usePathname();
  const { wallet } = useWallet();
  const owner = wallet.status === "ready" ? wallet.address : "";
  const ownerLabel = owner
    ? `${owner.slice(0, 4)}…${owner.slice(-4)}`
    : WALLET_LABELS[wallet.status === "ready" ? "loading" : wallet.status];

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 overflow-y-auto bg-[#f7f6f4] px-3 py-4 lg:flex">
        <Link
          href="/"
          className="flex items-center gap-2 px-2.5 text-[15px] font-medium tracking-[-0.02em] text-ink"
        >
          <SunnyMascot rays className="size-7" />
          Sunnyfi
        </Link>

        <Link
          href="/app/stake"
          className="flex h-10 items-center gap-2 rounded-xl bg-white px-3 text-sm text-ink shadow-soft ring-1 ring-ink/[0.06] transition-colors hover:bg-white/70"
        >
          <NewStakeTile className="size-6" />
          New stake
        </Link>

        <nav aria-label="App" className="flex flex-col gap-0.5">
          {NAV.map((item) => {
            const NavIcon = item.icon;
            const active = isActive(pathname, item.href) && !pathname.startsWith("/app/markets/");
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={rowStyle(active)}
              >
                <NavIcon className="size-6" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-col gap-0.5">
          <p className="px-2.5 pb-1 text-xs text-subtle">Your agent</p>
          <Link href="/app/agent" className={rowStyle(pathname.startsWith("/app/agent"))}>
            <SunnyMascot rays className="size-5" />
            <span className="flex-1">Sunny</span>
            <span className="size-1.5 rounded-full bg-emerald-500" aria-label="Live" />
          </Link>
        </div>

        <div className="flex flex-col gap-0.5">
          <p className="px-2.5 pb-1 text-xs text-subtle">Live arenas</p>
          {arenas.map((arena) => {
            const href = `/app/markets/${arena.id}`;
            return (
              <Link key={arena.id} href={href} className={rowStyle(pathname === href)}>
                <BrandLogo logo={arena.logo} size={20} className="size-5" />
                <span className="truncate">{arena.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="mt-auto flex items-center gap-2.5 px-2.5 text-[13px]">
          <span className="flex size-7 items-center justify-center rounded-full bg-ink font-mono text-[10px] text-white">
            {owner ? owner.slice(0, 2) : "··"}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-mono text-xs text-ink">{ownerLabel}</span>
            <span className="block text-xs text-muted">Burner wallet · Testnet</span>
          </span>
        </div>
      </aside>

      <nav
        aria-label="App"
        className="sticky top-0 z-30 flex items-center gap-1 overflow-x-auto border-b border-ink/[0.06] bg-white/90 px-3 py-2 backdrop-blur-md lg:hidden"
      >
        <Link href="/" className="mr-1 shrink-0">
          <SunnyMascot rays className="size-8" />
        </Link>
        {[...NAV, { label: "Sunny", href: "/app/agent", icon: HomeTile }].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] ${isActive(pathname, item.href) ? "bg-ink/[0.06] text-ink" : "text-ink/70"}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
