"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, SparkleIcon } from "../ui/icons";
import { AgentAvatar } from "./agent-avatar";
import type { Agent } from "./content";

interface AgentCarouselProps {
  readonly agents: readonly Agent[];
}

export function AgentCarousel({ agents }: AgentCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = agents.length;
  const go = (offset: number) => setActiveIndex((current) => (current + offset + total) % total);

  return (
    <div>
      <ul className="flex h-72 gap-3">
        {agents.map((agent, index) => {
          const active = index === activeIndex;
          return (
            <li
              key={agent.name}
              className={`overflow-hidden rounded-[1.5rem] transition-[flex-grow] duration-700 ease-out-expo ${active ? "flex-[2.6]" : "flex-1"}`}
            >
              {active ? (
                <article className="flex h-full flex-col justify-between bg-[image:var(--gradient-sunset)] p-5 text-white">
                  <header>
                    <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold">
                      {agent.role}
                    </span>
                    <h3 className="mt-3 text-2xl font-normal tracking-[-0.04em]">{agent.name}</h3>
                  </header>
                  <p className="text-xs leading-relaxed text-white/90 sm:text-[13px]">
                    {agent.description}
                  </p>
                  <ul className="space-y-1.5">
                    {agent.limits.map((limit) => (
                      <li key={limit} className="flex items-center gap-2 text-[11px] text-white/85">
                        <SparkleIcon className="size-3 shrink-0" />
                        {limit}
                      </li>
                    ))}
                  </ul>
                </article>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show ${agent.name}`}
                  className="relative block size-full"
                >
                  <AgentAvatar tint={agent.tint} />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent p-3 text-left text-[11px] font-semibold text-white">
                    {agent.name}
                  </span>
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-5 flex items-center justify-between gap-6">
        <div className="h-0.5 w-40 overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-ink transition-[width] duration-500"
            style={{ width: `${((activeIndex + 1) / total) * 100}%` }}
          />
        </div>
        <div className="flex items-center gap-2 text-[11px] font-medium text-muted">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous agent"
            className="rounded p-1 hover:text-ink"
          >
            <ChevronLeftIcon className="size-3.5" />
          </button>
          <span aria-live="polite">
            {activeIndex + 1} / {total}
          </span>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next agent"
            className="rounded p-1 hover:text-ink"
          >
            <ChevronRightIcon className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
