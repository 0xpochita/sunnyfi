import { Container } from "../ui/container";
import { SectionHeading } from "../ui/section-heading";
import { MARKETS } from "./content";
import { MarketCard } from "./market-card";

export function Markets() {
  return (
    <section id="markets" className="py-24">
      <Container className="flex flex-col items-center">
        <SectionHeading
          eyebrow="Markets"
          title={
            <>
              Price markets, <span className="text-brand-500">settled by oracle</span>
            </>
          }
          description="Simple yes-or-no questions on XLM, BTC and EURC. Correct predictions share the pool, and predictions close one hour before expiry."
        />
        <div className="mt-12 grid w-full gap-4 md:grid-cols-3">
          {MARKETS.map((market) => (
            <MarketCard key={market.id} market={market} />
          ))}
        </div>
        <p className="mt-6 max-w-lg text-center text-xs leading-relaxed text-subtle">
          Illustrative markets. Outcomes come from Reflector prices checked by the Oracle Guard for
          staleness, deviation and sudden moves. Markets are voided and refunded if the guard keeps
          failing.
        </p>
      </Container>
    </section>
  );
}
