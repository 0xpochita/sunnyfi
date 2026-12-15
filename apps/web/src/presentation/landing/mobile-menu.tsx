"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { useEffect } from "react";
import { ChevronRightIcon } from "../ui/icons";
import { NAV_LINKS, NAV_MENU } from "./content";
import { ITEM, NAV_ICONS, PANEL, SPRING } from "./nav-motion";

interface MenuButtonProps {
  readonly open: boolean;
  readonly onToggle: () => void;
  readonly tone: string;
}

const BAR = "absolute left-1/2 h-[1.5px] w-4 -translate-x-1/2 rounded-full bg-current";

export function MenuButton({ open, onToggle, tone }: MenuButtonProps) {
  return (
    <MotionConfig reducedMotion="user">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={onToggle}
        className={`relative ml-2 flex size-10 shrink-0 items-center justify-center rounded-full transition-colors md:hidden ${tone}`}
      >
        <motion.span
          aria-hidden
          className={BAR}
          initial={false}
          animate={open ? { top: "50%", rotate: 45 } : { top: "40%", rotate: 0 }}
          transition={SPRING}
        />
        <motion.span
          aria-hidden
          className={BAR}
          initial={false}
          animate={open ? { top: "50%", rotate: -45 } : { top: "60%", rotate: 0 }}
          transition={SPRING}
        />
      </button>
    </MotionConfig>
  );
}

interface MobileMenuPanelProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

export function MobileMenuPanel({ open, onClose }: MobileMenuPanelProps) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open, onClose]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open ? (
          <motion.div
            key="mobile-backdrop"
            aria-hidden
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto fixed inset-0 -z-10 bg-ink/25 backdrop-blur-[2px] md:hidden"
          />
        ) : null}
        {open ? (
          <motion.nav
            key="mobile-menu"
            id="mobile-menu"
            aria-label="Mobile"
            variants={PANEL}
            initial="hidden"
            animate="shown"
            exit="leaving"
            style={{ transformOrigin: "top center" }}
            className="pointer-events-auto mx-4 mt-2 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-[1.75rem] bg-white p-2 shadow-[0_24px_60px_-20px_rgb(90_40_10/0.35)] ring-1 ring-ink/[0.06] md:hidden"
          >
            {NAV_MENU.map((group) => (
              <div key={group.title} className="p-2">
                <motion.p variants={ITEM} className="px-2.5 pb-1.5 text-xs text-subtle">
                  {group.title}
                </motion.p>
                <ul>
                  {group.links.map((link) => {
                    const LinkIcon = NAV_ICONS[link.icon];
                    return (
                      <motion.li key={link.label} variants={ITEM}>
                        <Link
                          href={link.href}
                          onClick={onClose}
                          className="flex items-center gap-3 rounded-2xl px-2.5 py-2 transition-colors active:bg-surface"
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface text-brand-500 ring-1 ring-ink/[0.05]">
                            <LinkIcon size={18} weight="duotone" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm text-ink">{link.label}</span>
                            <span className="block truncate text-xs text-muted">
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
            <motion.div variants={ITEM} className="flex flex-wrap gap-1.5 px-4 pt-1 pb-3">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  className="rounded-full bg-surface px-3.5 py-2 text-[13px] text-ink transition-colors active:bg-ink/[0.08]"
                >
                  {link.label}
                </a>
              ))}
            </motion.div>
            <motion.div variants={ITEM}>
              <Link
                href="/app/stake"
                onClick={onClose}
                className="relative isolate flex items-center justify-between overflow-hidden rounded-[1.4rem] bg-surface px-4 py-4"
              >
                <span className="relative z-10">
                  <span className="block text-sm text-ink">Try it on testnet</span>
                  <span className="mt-0.5 flex items-center gap-1 text-xs font-medium text-brand-600">
                    Launch app <ChevronRightIcon className="size-3" />
                  </span>
                </span>
                <motion.span
                  aria-hidden
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ ...SPRING, delay: 0.18 }}
                  className="absolute -right-5 -bottom-8 aspect-square w-20 rounded-full bg-[radial-gradient(circle_at_50%_30%,#fff3e0_0px,#ffc98f_10px,#ff9a52_24px,#f2682c_42px)] shadow-[0_0_30px_8px_rgb(255_170_90/0.4)]"
                />
              </Link>
            </motion.div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}
