"use client";

import { InfoIcon } from "@phosphor-icons/react";
import { useId, useState } from "react";
import type { ReactNode } from "react";

interface InfoTipProps {
  readonly label: string;
  readonly children: ReactNode;
}

export function InfoTip({ label, children }: InfoTipProps) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => setOpen((value) => !value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="flex size-5 items-center justify-center rounded-full text-subtle transition-colors hover:text-ink"
      >
        <InfoIcon size={15} />
      </button>
      {open ? (
        <span
          id={id}
          role="tooltip"
          className="absolute top-full left-1/2 z-30 mt-2 w-72 -translate-x-1/2 rounded-2xl bg-ink px-3.5 py-3 text-left text-[13px] leading-relaxed font-normal text-white/90 shadow-lg"
        >
          {children}
        </span>
      ) : null}
    </span>
  );
}
