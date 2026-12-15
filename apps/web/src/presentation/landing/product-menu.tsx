"use client";

import {
  FileTsIcon,
  GaugeIcon,
  PlantIcon,
  PlugsConnectedIcon,
  ShieldCheckIcon,
  SunIcon,
  SwordIcon,
  VaultIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import type { Variants } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FocusEvent } from "react";
import { ChevronRightIcon } from "../ui/icons";
import { NAV_MENU } from "./content";
import type { NavIcon } from "./content";

const NAV_ICONS: Record<NavIcon, Icon> = {
  stake: VaultIcon,
  agent: SunIcon,
  markets: SwordIcon,
  reserves: ShieldCheckIcon,
  sdk: FileTsIcon,
  mcp: PlugsConnectedIcon,
  oracle: GaugeIcon,
  yield: PlantIcon,
};

const CLOSE_DELAY_MS = 140;
const SPRING = { type: "spring", stiffness: 380, damping: 32, mass: 0.8 } as const;

const PANEL: Variants = {
  hidden: { opacity: 0, y: -10, scale: 0.97, filter: "blur(6px)" },
  shown: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { ...SPRING, staggerChildren: 0.035, delayChildren: 0.06 },
  },
  leaving: {
    opacity: 0,
    y: -6,
    scale: 0.98,
    filter: "blur(4px)",
    transition: { duration: 0.16, ease: [0.4, 0, 1, 1] },
  },
};

const ITEM: Variants = {
  hidden: { opacity: 0, y: 8 },
  shown: { opacity: 1, y: 0, transition: SPRING },
};

interface ProductMenuProps {
  readonly linkTone: string;
}

export function ProductMenu({ linkTone }: ProductMenuProps) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const show = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
  };

  const hide = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  };

  const leaveFocus = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) hide();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={leaveFocus}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
      >
        <button
          type="button"
          aria-haspopup="true"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className={`flex items-center gap-1 rounded-full px-3.5 py-2 transition-colors ${linkTone}`}
        >
          Product
          <motion.svg
            viewBox="0 0 24 24"
            aria-hidden
            className="size-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            animate={{ rotate: open ? 180 : 0 }}
            transition={SPRING}
          >
            <path d="m6 9 6 6 6-6" />
          </motion.svg>
        </button>
        <AnimatePresence>
          {open ? (
            <div className="absolute top-full left-1/2 w-[52rem] -translate-x-1/2 pt-3">
              <motion.div
                key="product-menu"
                variants={PANEL}
                initial="hidden"
                animate="shown"
                exit="leaving"
                style={{ transformOrigin: "top center" }}
                className="grid grid-cols-[1fr_1fr_0.85fr] gap-1 rounded-[1.75rem] bg-white p-2 shadow-[0_24px_60px_-20px_rgb(90_40_10/0.35)] ring-1 ring-ink/[0.06]"
              >
                {NAV_MENU.map((group) => (
                  <div key={group.title} className="p-2">
                    <motion.p variants={ITEM} className="px-2.5 pb-2 text-xs text-subtle">
                      {group.title}
                    </motion.p>
                    <ul>
                      {group.links.map((link) => {
                        const LinkIcon = NAV_ICONS[link.icon];
                        return (
                          <motion.li key={link.label} variants={ITEM}>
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
                          </motion.li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
                <motion.div variants={ITEM} className="flex">
                  <Link
                    href="/app/stake"
                    className="relative isolate flex flex-1 flex-col overflow-hidden rounded-[1.4rem] bg-surface p-4 text-left"
                  >
                    <span className="relative z-10 text-sm text-ink">Try it on testnet</span>
                    <span className="relative z-10 mt-1 text-xs leading-relaxed text-muted">
                      Stake test USDC and watch Sunny work.
                    </span>
                    <span className="relative z-10 mt-auto flex items-center gap-1 pt-20 text-xs font-medium text-ink">
                      Launch app <ChevronRightIcon className="size-3" />
                    </span>
                    <motion.span
                      aria-hidden
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ ...SPRING, delay: 0.12 }}
                      className="absolute -right-6 -bottom-10 aspect-square w-28 rounded-full bg-[radial-gradient(circle_at_50%_30%,#fff3e0_0px,#ffc98f_14px,#ff9a52_34px,#f2682c_60px)] shadow-[0_0_40px_10px_rgb(255_170_90/0.45)]"
                    />
                  </Link>
                </motion.div>
              </motion.div>
            </div>
          ) : null}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
