import { BrandLogo } from "../ui/brand-logo";
import { Container } from "../ui/container";
import { ECOSYSTEM } from "./content";

export function Ecosystem() {
  const loop = [...ECOSYSTEM, ...ECOSYSTEM];

  return (
    <section className="border-y border-line bg-surface">
      <Container className="flex items-center gap-8 py-7">
        <p className="shrink-0 text-[15px] text-muted">Built on Stellar</p>
        <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
          <ul className="flex w-max animate-marquee items-center gap-12">
            {loop.map((logo, index) => (
              <li
                key={`${logo.name}-${index}`}
                aria-hidden={index >= ECOSYSTEM.length}
                className="flex items-center gap-2 text-lg font-medium tracking-[-0.03em] text-ink/60 grayscale transition duration-300 hover:text-ink hover:grayscale-0"
              >
                <BrandLogo logo={logo} size={26} className="size-6.5" />
                {logo.name}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
