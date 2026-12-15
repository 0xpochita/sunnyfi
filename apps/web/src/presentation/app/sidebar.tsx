"use client";

import {
  BookOpenIcon,
  ChartLineUpIcon,
  DotsThreeVerticalIcon,
  FingerprintIcon,
  HandCoinsIcon,
  LifebuoyIcon,
  MagnifyingGlassIcon,
  ScrollIcon,
  ShieldCheckIcon,
  SidebarSimpleIcon,
  SquaresFourIcon,
  SunIcon,
  TrophyIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SunnyMascot } from "../ui/sunny-mascot";

interface NavItem {
  readonly label: string;
  readonly href: string;
  readonly icon: Icon;
  readonly badge?: string;
}

interface NavGroup {
  readonly title: string;
  readonly items: readonly NavItem[];
}

const isActive = (pathname: string, href: string) =>
  href === "/app" ? pathname === href : pathname.startsWith(href);

interface SidebarProps {
  readonly owner: string;
  readonly openMarkets: number;
  readonly rationales: number;
}

export function Sidebar({ owner, openMarkets, rationales }: SidebarProps) {
  const pathname = usePathname();
  const groups: readonly NavGroup[] = [
    {
      title: "Essentials",
      items: [
        { label: "Overview", href: "/app", icon: SquaresFourIcon },
        { label: "Stake", href: "/app/stake", icon: HandCoinsIcon },
        { label: "My agent", href: "/app/agent", icon: SunIcon, badge: "Live" },
      ],
    },
    {
      title: "Arena",
      items: [
        {
          label: "Markets",
          href: "/app/markets",
          icon: ChartLineUpIcon,
          badge: String(openMarkets),
        },
        { label: "Rationale feed", href: "/app/feed", icon: ScrollIcon, badge: String(rationales) },
        { label: "Leaderboard", href: "/app/leaderboard", icon: TrophyIcon },
      ],
    },
    {
      title: "Protocol",
      items: [{ label: "Solvency", href: "/app/solvency", icon: ShieldCheckIcon }],
    },
  ];
  const flat = groups.flatMap((group) => group.items);

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col gap-4 overflow-y-auto p-3 lg:flex">
        <div className="flex items-center gap-2.5 px-1 pt-1">
          <Link href="/" className="flex min-w-0 flex-1 items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-white shadow-soft ring-1 ring-ink/[0.07]">
              <SunnyMascot rays className="size-7" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-medium text-ink">Sunnyfi</span>
              <span className="block truncate text-[11px] text-muted">Testnet workspace</span>
            </span>
          </Link>
          <SidebarSimpleIcon size={16} className="text-muted" aria-hidden />
        </div>

        <label className="flex h-8 items-center gap-2 rounded-lg bg-ink/[0.045] px-2.5 text-[13px] text-muted">
          <MagnifyingGlassIcon size={14} />
          <input
            placeholder="Search"
            aria-label="Search"
            className="w-full min-w-0 bg-transparent text-ink outline-none placeholder:text-muted"
          />
          <kbd className="rounded border border-ink/10 bg-white px-1 font-sans text-[10px] text-muted">
            /
          </kbd>
        </label>

        <nav aria-label="App" className="flex flex-col gap-4">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="px-2.5 pb-1 text-[11px] font-medium text-subtle">{group.title}</p>
              <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  const ItemIcon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-colors ${active ? "bg-white font-medium text-ink shadow-soft ring-1 ring-ink/[0.07]" : "text-ink/70 hover:bg-ink/[0.04] hover:text-ink"}`}
                      >
                        <ItemIcon
                          size={16}
                          weight={active ? "fill" : "regular"}
                          className={active ? "text-brand-500" : ""}
                        />
                        <span className="flex-1">{item.label}</span>
                        {item.badge ? (
                          <span
                            className={`rounded-md px-1.5 text-[11px] tabular-nums ${item.badge === "Live" ? "bg-emerald-50 text-emerald-700" : "bg-ink/[0.06] text-muted"}`}
                          >
                            {item.badge}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-3">
          <div className="rounded-xl bg-white p-1.5 shadow-soft ring-1 ring-ink/[0.07]">
            <div className="relative flex h-24 items-end justify-center overflow-hidden rounded-lg bg-[linear-gradient(180deg,var(--color-dusk-high),var(--color-dusk-mid)_45%,var(--color-dusk-haze))]">
              <span className="absolute top-3 left-4 h-4 w-16 rounded-full bg-white/70 blur-md" />
              <span className="absolute top-8 right-3 h-3 w-12 rounded-full bg-white/60 blur-md" />
              <SunnyMascot rays className="relative -mb-5 size-20" />
            </div>
            <div className="px-1.5 pt-2.5 pb-1">
              <p className="text-[13px] font-medium text-ink">Finish setup</p>
              <p className="mt-0.5 text-xs leading-snug text-muted">
                Connect an MCP agent to compete in the arena.
              </p>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-muted">
                  <svg viewBox="0 0 16 16" className="size-3.5 -rotate-90" aria-hidden>
                    <circle
                      cx="8"
                      cy="8"
                      r="6"
                      fill="none"
                      stroke="var(--color-line)"
                      strokeWidth="2"
                    />
                    <circle
                      cx="8"
                      cy="8"
                      r="6"
                      fill="none"
                      stroke="var(--color-brand-500)"
                      strokeWidth="2"
                      strokeDasharray="37.7"
                      strokeDashoffset="18.85"
                      strokeLinecap="round"
                    />
                  </svg>
                  2 of 4
                </span>
                <span className="flex gap-2">
                  <button type="button" className="text-muted hover:text-ink">
                    Skip
                  </button>
                  <Link href="/app/agent" className="font-medium text-ink hover:text-brand-600">
                    Next
                  </Link>
                </span>
              </div>
            </div>
          </div>

          <ul className="flex flex-col gap-0.5 text-[13px] text-ink/70">
            <li>
              <Link
                href="/#faq"
                className="flex h-8 items-center gap-2.5 rounded-lg px-2.5 hover:bg-ink/[0.04]"
              >
                <BookOpenIcon size={16} /> Docs
              </Link>
            </li>
            <li>
              <Link
                href="/#faq"
                className="flex h-8 items-center gap-2.5 rounded-lg px-2.5 hover:bg-ink/[0.04]"
              >
                <LifebuoyIcon size={16} /> Help & support
              </Link>
            </li>
          </ul>

          <div className="flex items-center gap-2.5 border-t border-ink/[0.06] px-1 pt-3">
            <span className="flex size-8 items-center justify-center rounded-full bg-ink text-white">
              <FingerprintIcon size={16} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-mono text-xs text-ink">{owner}</span>
              <span className="block text-[11px] text-muted">Passkey · Testnet</span>
            </span>
            <DotsThreeVerticalIcon size={16} className="text-muted" aria-hidden />
          </div>
        </div>
      </aside>

      <nav
        aria-label="App"
        className="sticky top-0 z-30 flex items-center gap-1 overflow-x-auto border-b border-ink/[0.06] bg-canvas/90 px-3 py-2 backdrop-blur-md lg:hidden"
      >
        <Link href="/" className="mr-1 shrink-0">
          <SunnyMascot rays className="size-8" />
        </Link>
        {flat.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[13px] ${active ? "bg-white font-medium text-ink shadow-soft ring-1 ring-ink/[0.07]" : "text-ink/70"}`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
