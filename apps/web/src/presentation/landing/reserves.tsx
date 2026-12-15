import { ButtonLink } from "../ui/button-link";
import { Container } from "../ui/container";
import { SectionHeading } from "../ui/section-heading";
import { STATS } from "./content";

export function Reserves() {
  return (
    <section id="reserves" className="py-24">
      <Container className="flex flex-col items-center">
        <SectionHeading
          eyebrow="Reserves"
          title={
            <>
              Reserves you can <span className="text-brand-500">verify</span>
            </>
          }
          description="Principal, Blend position, Sun Reserve, outstanding vouchers and coverage are public and on-chain. No login needed."
        />
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {STATS.map((stat) => (
            <article
              key={stat.label}
              className="rounded-[1.75rem] bg-[image:var(--gradient-rim)] p-px shadow-card"
            >
              <div className="flex size-56 flex-col justify-between rounded-[calc(1.75rem-1px)] bg-[linear-gradient(180deg,#ffffff,var(--color-brand-50))] p-5 text-left">
                <div className="flex items-start justify-between">
                  <span className="text-[11px] font-medium text-subtle">{stat.tag}</span>
                  <span className="text-5xl font-normal tracking-[-0.05em] text-ink">
                    {stat.value}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-ink">{stat.label}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{stat.caption}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-10">
          <ButtonLink href="#risks" variant="secondary" size="sm">
            Read the risk notes
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
