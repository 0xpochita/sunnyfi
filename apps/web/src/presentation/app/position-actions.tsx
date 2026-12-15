"use client";

import { redeemTask, withdrawTask } from "@/wallet/tasks";
import { useChainAction } from "@/wallet/use-chain-action";
import { ActionStatus } from "./action-status";
import { formatNumber } from "./format";
import { buttonStyles } from "./kit";

interface WithdrawButtonProps {
  readonly positionId: string;
  readonly matured: boolean;
}

export function WithdrawButton({ positionId, matured }: WithdrawButtonProps) {
  const { run, state, ready } = useChainAction();
  if (state.status !== "idle" && state.status !== "pending") {
    return (
      <span className="text-xs">
        <ActionStatus state={state} done="Principal returned" />
      </span>
    );
  }
  return (
    <button
      type="button"
      disabled={!ready || state.status === "pending"}
      onClick={() => run(withdrawTask(positionId))}
      className={buttonStyles(matured ? "primary" : "soft", "sm")}
    >
      {state.status === "pending" ? "Withdrawing…" : matured ? "Withdraw" : "Try early"}
    </button>
  );
}

interface RedeemButtonProps {
  readonly vouchers: number;
}

export function RedeemButton({ vouchers }: RedeemButtonProps) {
  const { run, state, ready } = useChainAction();
  return (
    <span className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={!ready || vouchers <= 0 || state.status === "pending"}
        onClick={() => run(redeemTask(vouchers))}
        className={buttonStyles("brand", "sm")}
      >
        {state.status === "pending" ? "Redeeming…" : `Redeem ${formatNumber(vouchers)} SV`}
      </button>
      <span className="text-xs">
        <ActionStatus state={state} done="Paid in USDC" />
      </span>
    </span>
  );
}
