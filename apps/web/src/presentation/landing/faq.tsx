import { Container } from "../ui/container";
import { PlusIcon } from "../ui/icons";
import { Eyebrow } from "../ui/section-heading";
import { FAQS } from "./content";

export function Faq() {
  return (
    <section id="faq" className="py-28">
      <Container className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
        <div className="md:sticky md:top-28 md:self-start">
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="mt-5 text-4xl leading-[1.04] font-normal tracking-[-0.045em] text-ink sm:text-5xl">
            Questions,
            <br />
            <span className="text-subtle">answered plainly</span>
          </h2>
          <p className="mt-5 max-w-xs text-base leading-relaxed text-muted">
            Everything about how your stake, your agent and your yield work together.
          </p>
        </div>
        <div className="flex flex-col gap-2.5">
          {FAQS.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-[1.25rem] bg-white shadow-soft ring-1 ring-ink/[0.07] transition-shadow open:shadow-card"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[15px] text-ink [&::-webkit-details-marker]:hidden">
                {faq.question}
                <PlusIcon className="size-4 shrink-0 text-muted transition-transform duration-300 ease-out-expo group-open:rotate-45" />
              </summary>
              <p className="px-5 pb-5 text-[15px] leading-relaxed text-muted">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
