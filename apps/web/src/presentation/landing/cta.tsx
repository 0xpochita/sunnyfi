import { ButtonLink } from "../ui/button-link";
import { Container } from "../ui/container";
import { ChevronRightIcon } from "../ui/icons";
import { Eyebrow } from "../ui/section-heading";
import { SunnyMascot } from "../ui/sunny-mascot";
import { RISK_NOTE } from "./content";

export function Cta() {
  return (
    <section id="cta" className="relative overflow-hidden pt-28">
      <Container className="relative z-10 flex flex-col items-center text-center">
        <Eyebrow>Get started</Eyebrow>
        <h2 className="mt-5 text-5xl leading-[1.02] font-normal tracking-[-0.05em] text-ink sm:text-6xl">
          Keep your savings.
          <br />
          <span className="text-brand-500">Let your agent play.</span>
        </h2>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-muted">
          Stake test USDC with one click and watch your agent find yield and make price predictions
          on Stellar testnet. Or plug in your own agent through the SDK or MCP.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          <ButtonLink href="/app/stake">
            Stake on testnet
            <ChevronRightIcon className="size-4" />
          </ButtonLink>
          <ButtonLink href="/app/agent" variant="secondary">
            Build an agent
          </ButtonLink>
        </div>
        <p id="risks" className="mt-6 max-w-md text-xs leading-relaxed text-subtle">
          {RISK_NOTE}
        </p>
      </Container>
      <div aria-hidden className="relative mt-16 h-72 sm:h-96">
        <div className="absolute top-0 left-1/2 aspect-square w-[180%] -translate-x-1/2 rounded-full bg-[conic-gradient(from_200deg,#ffd75e,#ff8a8a,#ffb070,#fff1b0,#ff9a5c,#ffd75e)] p-[3px] blur-[0.5px] sm:w-[160%]">
          <div className="size-full rounded-full bg-[radial-gradient(circle_at_50%_0%,#fff3e0_0px,#ffc98f_70px,#ff9a52_170px,#f2682c_280px,#cf4a1c_380px)]" />
        </div>
        <div className="absolute top-0 left-1/2 aspect-square w-[180%] -translate-x-1/2 rounded-full shadow-[0_-30px_120px_20px_rgb(255_170_90/0.45)] sm:w-[160%]" />
        <SunnyMascot className="absolute -top-14 left-1/2 size-28 -translate-x-1/2 animate-float drop-shadow-[0_20px_30px_rgb(242_104_44/0.45)]" />
      </div>
    </section>
  );
}
