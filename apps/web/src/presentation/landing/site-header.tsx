"use client";

import {
  ChartLineUpIcon,
  FileTsIcon,
  GaugeIcon,
  HandCoinsIcon,
  PlantIcon,
  PlugsConnectedIcon,
  ShieldCheckIcon,
  SunIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRightIcon } from "../ui/icons";
import { SunnyMascot } from "../ui/sunny-mascot";
import { NAV_LINKS, NAV_MENU } from "./content";
import type { NavIcon } from "./content";

const SCROLL_THRESHOLD = 24;

const NAV_ICONS: Record<NavIcon, Icon> = {
  stake: HandCoinsIcon,
  agent: SunIcon,
  markets: ChartLineUpIcon,
  solvency: ShieldCheckIcon,
  sdk: FileTsIcon,
  mcp: PlugsConnectedIcon,
  oracle: GaugeIcon,
  yield: PlantIcon,
};

const MORPH = "transition-all duration-500 ease-out-expo motion-reduce:transition-none";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const linkTone = scrolled
    ? "text-ink/80 hover:bg-ink/5 hover:text-ink"
    : "text-white/90 hover:bg-white/15 hover:text-white";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div
        className={`mx-auto flex w-full max-w-6xl justify-center px-4 md:px-10 ${MORPH} ${scrolled ? "pt-3" : "pt-2"}`}
      >
        <div
          className={`pointer-events-auto relative flex h-13 min-w-0 items-center rounded-full border ${MORPH} ${scrolled ? "grow-0 border-ink/[0.07] bg-white/90 pr-1.5 pl-1.5 shadow-[0_8px_30px_rgb(90_40_10/0.12)] backdrop-blur-md" : "grow border-transparent pr-0 pl-0"}`}
        >
          <a
            href="#top"
            aria-label="Sunnyfi home"
            className={`flex shrink-0 items-center gap-2 text-lg font-medium tracking-[-0.03em] ${scrolled ? "text-ink" : "text-white"}`}
          >
            <SunnyMascot rays className={`${MORPH} size-10`} />
            <span
              className={`overflow-hidden whitespace-nowrap ${MORPH} ${scrolled ? "max-w-0 opacity-0" : "max-w-24 opacity-100"}`}
            >
              Sunnyfi
            </span>
          </a>

          <nav
            aria-label="Main"
            className={`mx-auto hidden items-center gap-0.5 px-4 text-sm md:flex ${MORPH}`}
          >
            <div className="group">
              <button
                type="button"
                aria-haspopup="true"
                className={`flex items-center gap-1 rounded-full px-3.5 py-2 transition-colors ${linkTone}`}
              >
                Product
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden
                  className="size-3.5 transition-transform duration-300 group-focus-within:rotate-180 group-hover:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              <div className="invisible absolute top-full left-1/2 w-[52rem] -translate-x-1/2 pt-3 opacity-0 transition-all duration-300 ease-out-expo group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="grid grid-cols-[1fr_1fr_0.85fr] gap-1 rounded-[1.75rem] bg-white p-2 shadow-[0_24px_60px_-20px_rgb(90_40_10/0.35)] ring-1 ring-ink/[0.06]">
                  {NAV_MENU.map((group) => (
                    <div key={group.title} className="p-2">
                      <p className="px-2.5 pb-2 text-xs text-subtle">{group.title}</p>
                      <ul>
                        {group.links.map((link) => {
                          const LinkIcon = NAV_ICONS[link.icon];
                          return (
                            <li key={link.label}>
                              <Link
                                href={link.href}
                                className="group/item flex items-start gap-3 rounded-2xl px-2.5 py-2 transition-colors hover:bg-surface"
                              >
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface text-brand-500 ring-1 ring-ink/[0.05] transition-colors group-hover/item:bg-white">
                                  <LinkIcon size={18} weight="duotone" />
                                </span>
                                <span>
                                  <span className="block text-sm text-ink">{link.label}</span>
                                  <span className="block text-xs whitespace-nowrap text-muted">
                                    {link.description}
                                  </span>
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                  <Link
                    href="/app/stake"
                    className="relative isolate flex flex-col overflow-hidden rounded-[1.4rem] bg-surface p-4 text-left"
                  >
                    <span className="relative z-10 text-sm text-ink">Try it on testnet</span>
                    <span className="relative z-10 mt-1 text-xs leading-relaxed text-muted">
                      Stake test USDC and watch Sunny work.
                    </span>
                    <span className="relative z-10 mt-auto flex items-center gap-1 pt-16 text-xs font-medium text-white">
                      Launch app <ChevronRightIcon className="size-3" />
                    </span>
                    <span
                      aria-hidden
                      className="absolute -bottom-40 left-1/2 aspect-square w-[150%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_50%_0%,#fff3e0_0px,#ffc98f_24px,#ff9a52_60px,#f2682c_100px)] shadow-[0_-10px_40px_rgb(255_170_90/0.5)]"
                    />
                  </Link>
                </div>
              </div>
            </div>
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-2 transition-colors ${linkTone}`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <Link
            href="/app"
            className={`ml-auto flex h-10 shrink-0 items-center rounded-full px-4.5 text-sm font-medium shadow-tactile transition-colors duration-300 md:ml-0 ${scrolled ? "bg-brand-500 text-white hover:bg-brand-600" : "bg-white text-ink hover:bg-white/90"}`}
          >
            Launch app
          </Link>
        </div>
      </div>
    </header>
  );
}
