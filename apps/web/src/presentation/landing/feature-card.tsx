import type { ReactNode } from "react";
import { ButtonLink } from "../ui/button-link";
import { SparkleIcon } from "../ui/icons";
import type { Highlight } from "./content";

const TONES = {
  brand: {
    card: "bg-[image:var(--gradient-sunset)] text-white",
    title: "text-white",
    text: "text-white/85",
    label: "text-white",
    content: "max-w-sm",
  },
  muted: {
    card: "bg-surface text-ink ring-1 ring-line",
    title: "text-ink",
    text: "text-muted",
    label: "text-ink",
    content: "max-w-[62%]",
  },
} as const;

interface FeatureCardProps {
  readonly title: string;
  readonly points: readonly Highlight[];
  readonly action: { readonly label: string; readonly href: string };
  readonly tone: keyof typeof TONES;
  readonly visual: ReactNode;
}

export function FeatureCard({ title, points, action, tone, visual }: FeatureCardProps) {
  const styles = TONES[tone];

  return (
    <article className={`relative min-h-96 overflow-hidden rounded-[1.75rem] p-8 ${styles.card}`}>
      <div className={`relative z-10 ${styles.content}`}>
        <h3 className={`text-2xl font-normal tracking-[-0.04em] ${styles.title}`}>{title}</h3>
        <ul className="mt-5 space-y-3">
          {points.map((point) => (
            <li key={point.label} className={`flex gap-2 text-sm leading-relaxed ${styles.text}`}>
              <SparkleIcon className="mt-0.5 size-3.5 shrink-0" />
              <span>
                <strong className={`font-semibold ${styles.label}`}>{point.label}</strong>{" "}
                {point.text}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <ButtonLink
            href={action.href}
            variant={tone === "brand" ? "ghost" : "secondary"}
            size="sm"
          >
            {action.label}
          </ButtonLink>
        </div>
      </div>
      {visual}
    </article>
  );
}
