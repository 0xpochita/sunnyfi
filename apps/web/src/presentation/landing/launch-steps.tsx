import { ButtonLink } from "../ui/button-link";
import { Container } from "../ui/container";
import { SectionHeading } from "../ui/section-heading";
import { STEPS } from "./content";
import { StepTabs } from "./step-tabs";

export function LaunchSteps() {
  return (
    <section id="how" className="bg-surface py-24">
      <Container className="flex flex-col items-center">
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              Set up your agent in <span className="text-brand-500">3 steps</span>
            </>
          }
          description="Passkey sign-in, no seed phrase, and no XLM needed for fees."
        />
        <div className="mt-10 w-full">
          <StepTabs steps={STEPS} />
        </div>
        <div className="mt-8">
          <ButtonLink href="/app/markets" variant="secondary" size="sm">
            Browse sample markets
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
