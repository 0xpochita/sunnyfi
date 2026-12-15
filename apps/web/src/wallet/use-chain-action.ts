"use client";

import { SunnyfiError } from "@sunnyfi/sdk";
import type { Sunnyfi } from "@sunnyfi/sdk";
import { useState } from "react";
import { useWallet } from "./wallet-provider";

export type ActionState =
  | { readonly status: "idle" | "pending" }
  | { readonly status: "done"; readonly hash: string }
  | { readonly status: "error"; readonly message: string; readonly code: number | undefined };

type ChainTask = (sunny: Sunnyfi, address: string) => Promise<{ readonly hash: string }>;

const messageOf = (error: unknown): string => {
  const text = error instanceof Error ? error.message : String(error);
  return text.split("\n")[0]?.slice(0, 180) ?? "Something went wrong.";
};

export function useChainAction() {
  const { wallet, refresh } = useWallet();
  const [state, setState] = useState<ActionState>({ status: "idle" });

  const run = async (task: ChainTask): Promise<boolean> => {
    if (wallet.status !== "ready") return false;
    setState({ status: "pending" });
    try {
      const { hash } = await task(wallet.sunny, wallet.address);
      setState({ status: "done", hash });
      await refresh();
      return true;
    } catch (error) {
      setState({
        status: "error",
        message: error instanceof SunnyfiError ? error.message : messageOf(error),
        code: error instanceof SunnyfiError ? error.code : undefined,
      });
      return false;
    }
  };

  return {
    wallet,
    state,
    run,
    ready: wallet.status === "ready",
    reset: () => setState({ status: "idle" }),
  };
}
