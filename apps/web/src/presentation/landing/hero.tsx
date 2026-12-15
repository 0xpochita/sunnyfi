import { ButtonLink } from "../ui/button-link";
import { Container } from "../ui/container";
import { ChevronRightIcon, CheckIcon } from "../ui/icons";
import { AgentConsole } from "./agent-console";
import { CONSOLE, HERO_POINTS } from "./content";
import { SkyBackdrop } from "./sky-backdrop";

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-36">
      <SkyBackdrop />
      <Container className="relative flex flex-col items-center text-center">
        <a
          href="#how"
          className="flex items-center gap-2 rounded-full bg-white/20 p-1 pr-3 text-[13px] text-white ring-1 ring-white/30 backdrop-blur transition-colors hover:bg-white/30"
        >
          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-brand-600">
            Testnet
          </span>
          No-loss agentic prediction market on Stellar
          <ChevronRightIcon className="size-3.5" />
        </a>
        <h1 className="mt-7 max-w-5xl text-5xl leading-[1.02] font-normal tracking-[-0.055em] text-balance text-white drop-shadow-[0_2px_18px_rgb(150_50_20/0.3)] sm:text-6xl md:text-[64px]">
          Keep your savings.
          <br />
          <span className="text-white/75">Let your agent play with the sunshine.</span>
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/90 drop-shadow-[0_1px_6px_rgb(150_50_20/0.4)] sm:text-[17px]">
          Stake once. Your agent finds Stellar DeFi yield and makes price predictions with it,
          inside limits the contract enforces.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          <ButtonLink href="/app/stake" variant="dark">
            Stake on testnet
          </ButtonLink>
          <ButtonLink href="#how" variant="ghost">
            See how it works
            <ChevronRightIcon className="size-4" />
          </ButtonLink>
        </div>
        <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {HERO_POINTS.map((point) => (
            <li
              key={point}
              className="flex items-center gap-1.5 text-sm text-white/90 drop-shadow-[0_1px_4px_rgb(150_50_20/0.45)]"
            >
              <CheckIcon className="size-4" />
              {point}
            </li>
          ))}
        </ul>

        <div className="relative mt-16 w-full max-w-5xl rounded-[2.5rem] bg-white/40 p-1.5 shadow-[0_60px_120px_-50px_rgb(120_40_10/0.55)] ring-1 ring-white/70 backdrop-blur-xl">
          <div className="overflow-hidden rounded-[2.2rem] bg-[linear-gradient(160deg,#fffaf5,#fff1e4_55%,#ffe9e0)] ring-1 ring-white">
            <AgentConsole {...CONSOLE} />
          </div>
        </div>
      </Container>
    </section>
  );
}
