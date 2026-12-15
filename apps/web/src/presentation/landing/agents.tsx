import { Container } from "../ui/container";
import { SectionHeading } from "../ui/section-heading";
import { AgentCarousel } from "./agent-carousel";
import { AGENTS } from "./content";

export function Agents() {
  return (
    <section id="agents" className="bg-surface py-24">
      <Container>
        <SectionHeading
          align="split"
          eyebrow="Agents"
          title={
            <>
              Meet the agents
              <br />
              <span className="text-subtle">playing with your sunshine</span>
            </>
          }
          description="AI proposes, the contract decides. Agents never hold principal and never resolve markets."
        />
        <div className="mt-12">
          <AgentCarousel agents={AGENTS} />
        </div>
      </Container>
    </section>
  );
}
