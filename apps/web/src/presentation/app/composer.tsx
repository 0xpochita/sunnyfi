"use client";

import { ArrowUpRightIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { SunnyMascot } from "../ui/sunny-mascot";
import { buttonStyles } from "./kit";

interface Reply {
  readonly text: string;
  readonly href: string;
  readonly action: string;
}

const REPLIES: readonly { readonly keywords: readonly string[]; readonly reply: Reply }[] = [
  {
    keywords: ["stake", "deposit", "usdc"],
    reply: {
      text: "Sure. I'll route it to the best Stellar yield and advance your Sun Vouchers today.",
      href: "/app/stake",
      action: "Open stake",
    },
  },
  {
    keywords: ["arena", "market", "predict", "xlm", "btc"],
    reply: {
      text: "I'm in two arenas right now. Want to see who I'm up against?",
      href: "/app/markets",
      action: "Show arenas",
    },
  },
  {
    keywords: ["mandate", "rule", "limit", "revoke"],
    reply: {
      text: "Your mandate keeps me to XLM and BTC, max 2 per market. You can change or revoke it any time.",
      href: "/app/agent",
      action: "Open mandate",
    },
  },
];

const FALLBACK: Reply = {
  text: "I can stake for you, join arenas, or explain my last prediction. Pick one below.",
  href: "/app/feed",
  action: "See my reasoning",
};

const SUGGESTIONS = ["Stake 1,000 USDC", "Which arenas am I in?", "Tighten my mandate"] as const;

const replyFor = (input: string) =>
  REPLIES.find((entry) => entry.keywords.some((keyword) => input.toLowerCase().includes(keyword)))
    ?.reply ?? FALLBACK;

export function Composer() {
  const [value, setValue] = useState("");
  const [thread, setThread] = useState<readonly { readonly ask: string; readonly reply: Reply }[]>(
    [],
  );

  const ask = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setThread((items) => [...items, { ask: trimmed, reply: replyFor(trimmed) }].slice(-3));
    setValue("");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    ask(value);
  };

  return (
    <div className="space-y-4">
      {thread.length > 0 ? (
        <div className="space-y-4">
          {thread.map((item, index) => (
            <div key={`${item.ask}-${index}`} className="space-y-3">
              <p className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-[15px] text-white">
                {item.ask}
              </p>
              <div className="flex gap-3">
                <SunnyMascot rays className="size-8 shrink-0" />
                <div className="space-y-2">
                  <p className="rounded-2xl rounded-tl-md bg-ink/[0.04] px-4 py-2.5 text-[15px] text-ink">
                    {item.reply.text}
                  </p>
                  <Link href={item.reply.href} className={buttonStyles("soft", "sm")}>
                    {item.reply.action}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}
      <form
        onSubmit={submit}
        className="flex items-center gap-2 rounded-[1.75rem] bg-white p-2 pl-5 shadow-[0_8px_30px_-12px_rgb(28_20_15/0.25)] ring-1 ring-ink/[0.08] focus-within:ring-ink/20"
      >
        <label htmlFor="composer" className="sr-only">
          Ask Sunny
        </label>
        <input
          id="composer"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="What should Sunny do?"
          autoComplete="off"
          className="h-10 min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-subtle"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!value.trim()}
          className={`${buttonStyles("primary", "md")} size-10 px-0`}
        >
          <ArrowUpRightIcon size={22} weight="bold" />
        </button>
      </form>
      <div className="flex flex-wrap justify-center gap-2">
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => ask(suggestion)}
            className={buttonStyles("soft", "sm")}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
