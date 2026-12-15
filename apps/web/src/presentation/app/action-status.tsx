"use client";

import type { ActionState } from "@/wallet/use-chain-action";
import { TxLink } from "./tx-link";

interface ActionStatusProps {
  readonly state: ActionState;
  readonly idle?: string;
  readonly pending?: string;
  readonly done?: string;
}

export function ActionStatus({
  state,
  idle = "",
  pending = "Signing and sending to Stellar testnet…",
  done = "Confirmed on testnet",
}: ActionStatusProps) {
  if (state.status === "pending") return <span className="text-muted">{pending}</span>;
  if (state.status === "done") {
    return (
      <span className="inline-flex items-center gap-1.5 text-emerald-700">
        {done} · <TxLink hash={state.hash} />
      </span>
    );
  }
  if (state.status === "error") {
    return (
      <span className="text-rose-600">
        {state.message}
        {state.code === undefined ? null : ` (contract error #${state.code})`}
      </span>
    );
  }
  return idle ? <span className="text-subtle">{idle}</span> : null;
}
