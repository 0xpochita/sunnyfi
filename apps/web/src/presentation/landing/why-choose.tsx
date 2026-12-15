import { Container } from "../ui/container";
import { SectionHeading } from "../ui/section-heading";
import { AUDIT_POINTS, PRINCIPAL_POINTS } from "./content";
import { FeatureCard } from "./feature-card";
import { GlassShape } from "./glass-shape";
import { MascotPeek } from "./mascot-peek";

export function WhyChoose() {
  return (
    <section id="features" className="pt-12 pb-24">
      <Container>
        <SectionHeading
          align="split"
          eyebrow="Why Sunnyfi"
          title={
            <>
              <span className="text-subtle">Why savers choose</span>
              <br />
              Sunnyfi
            </>
          }
          description="Yield on $1,000 is about $0.14 a day. Real, but too small to feel. Sunnyfi turns it into vouchers your agent can play with today."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          <FeatureCard
            tone="brand"
            title="Your principal never plays"
            points={PRINCIPAL_POINTS}
            action={{ label: "View reserves", href: "/app/reserves" }}
            visual={<GlassShape />}
          />
          <FeatureCard
            tone="muted"
            title="Agents you can audit"
            points={AUDIT_POINTS}
            action={{ label: "Meet the agents", href: "#agents" }}
            visual={<MascotPeek />}
          />
        </div>
      </Container>
    </section>
  );
}
