"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SunnyMascot } from "../ui/sunny-mascot";
import { NAV_LINKS } from "./content";
import { MenuButton, MobileMenuPanel } from "./mobile-menu";
import { ProductMenu } from "./product-menu";

const SCROLL_THRESHOLD = 24;

const MORPH = "transition-all duration-500 ease-out-expo motion-reduce:transition-none";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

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
            <ProductMenu linkTone={linkTone} />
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
          <MenuButton
            open={menuOpen}
            onToggle={() => setMenuOpen((value) => !value)}
            tone={scrolled || menuOpen ? "text-ink hover:bg-ink/5" : "text-white hover:bg-white/15"}
          />
        </div>
      </div>
      <MobileMenuPanel open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
