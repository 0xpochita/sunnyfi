import { cacheLife } from "next/cache";
import { BrandIcon } from "../ui/brand-icon";
import { Container } from "../ui/container";
import { SunnyMascot } from "../ui/sunny-mascot";
import { FOOTER_COLUMNS, SOCIALS } from "./content";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const APP_ROUTES: Record<string, string> = {
  Stake: "/app/stake",
  "My agent": "/app/agent",
  Markets: "/app/markets",
  "Rationale feed": "/app/feed",
  Leaderboard: "/app/leaderboard",
  Reserves: "/app/reserves",
  "Oracle Guard": "/app/reserves",
};

const toHref = (label: string) =>
  APP_ROUTES[label] ?? `#${label.toLowerCase().replaceAll(" ", "-")}`;

export function SiteFooter() {
  return (
    <footer className="relative -mt-px overflow-hidden bg-[linear-gradient(180deg,#cf4a1c_0%,#b5391a_45%,#8f2a1d_100%)] text-white">
      <Container className="relative z-10 pt-6">
        <div className="grid gap-12 md:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div className="flex flex-col gap-6">
            <span className="flex items-center gap-2 text-xl font-medium tracking-[-0.03em]">
              <SunnyMascot rays className="size-10" />
              Sunnyfi
            </span>
            <p className="max-w-xs text-sm leading-relaxed text-white/70">
              No-loss agentic prediction market on Stellar. Built for Stellar Hacks: Full Orbit.
            </p>
            <ul className="flex gap-2">
              {SOCIALS.map((social) => (
                <li key={social.slug}>
                  <a
                    href={`#${social.slug}`}
                    aria-label={social.title}
                    className="flex size-9 items-center justify-center rounded-full ring-1 ring-white/30 transition-colors hover:bg-white/10"
                  >
                    <BrandIcon icon={social} monochrome className="size-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="text-sm text-white/60">{column.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link}>
                    <a
                      href={toHref(link)}
                      className="text-[15px] text-white/90 transition-colors hover:text-white"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 py-5 text-[13px] text-white/70">
          <span>
            © <CopyrightYear /> Sunnyfi. Testnet only, not audited.
          </span>
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-emerald-400" />
            Running on Stellar testnet
          </span>
        </div>
      </Container>
      <p
        aria-hidden
        className="pointer-events-none -mb-[0.24em] text-center text-[24vw] leading-none font-medium tracking-[-0.07em] text-white/15 select-none"
      >
        Sunnyfi
      </p>
    </footer>
  );
}
