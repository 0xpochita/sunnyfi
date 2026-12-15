"use client";

import { useState } from "react";
import { SunnyMascot } from "../ui/sunny-mascot";
import type { Step } from "./content";

interface StepTabsProps {
  readonly steps: readonly Step[];
}

export function StepTabs({ steps }: StepTabsProps) {
  const [activeId, setActiveId] = useState(steps[0]?.id);
  const active = steps.find((step) => step.id === activeId) ?? steps[0];

  if (!active) return null;

  return (
    <div className="flex flex-col items-center">
      <div
        role="tablist"
        aria-label="Launch steps"
        className="flex gap-1 rounded-full bg-ink/[0.05] p-1"
      >
        {steps.map((step) => {
          const selected = step.id === active.id;
          return (
            <button
              key={step.id}
              type="button"
              role="tab"
              id={`tab-${step.id}`}
              aria-selected={selected}
              aria-controls={`panel-${step.id}`}
              onClick={() => setActiveId(step.id)}
              className={`h-9 rounded-full px-4 text-sm transition-colors duration-300 ${selected ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink"}`}
            >
              {step.tab}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${active.id}`}
        aria-labelledby={`tab-${active.id}`}
        className="relative mt-8 w-full max-w-2xl overflow-hidden rounded-[2rem] bg-[image:var(--gradient-glow)] px-6 pt-10 pb-0 shadow-card ring-1 ring-white"
      >
        <div className="absolute -top-20 -left-16 size-64 rounded-full bg-white/50 blur-3xl" />
        <div className="absolute -right-10 -bottom-24 size-72 rounded-full bg-brand-300/30 blur-3xl" />
        <div className="relative text-center">
          <h3 className="mx-auto max-w-sm text-2xl leading-tight font-normal tracking-[-0.04em] text-balance text-ink">
            {active.title}
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
            {active.description}
          </p>
        </div>
        <div className="relative mx-auto mt-8 w-full max-w-xs rounded-t-xl bg-white/95 p-3 shadow-card ring-1 ring-white">
          <div className="flex items-center justify-between border-b border-line pb-2.5">
            <span className="flex items-center gap-1.5 text-[11px] font-bold">
              <SunnyMascot className="size-4" />
              Sunnyfi
            </span>
            <span className="flex items-center gap-1 rounded-md bg-surface px-2 py-1 text-[10px] font-medium text-muted">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              {active.status}
            </span>
          </div>
          <dl className="mt-2 space-y-1">
            {active.rows.map((row, index) => {
              const result = index === active.rows.length - 1;
              return (
                <div
                  key={row.label}
                  className={`flex items-center justify-between gap-3 rounded-md px-2 py-1.5 text-[11px] ${result ? "bg-brand-50 font-semibold text-brand-700" : "text-muted"}`}
                >
                  <dt>{row.label}</dt>
                  <dd className={`font-mono ${result ? "" : "text-ink"}`}>{row.value}</dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </div>
  );
}
