"use client";

import { SignOutIcon, WalletIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { useWallet } from "@/wallet/wallet-provider";
import { buttonStyles } from "./kit";

const PENDING_LABELS = {
  loading: "Opening wallet…",
  creating: "Creating testnet wallet…",
  error: "Wallet unavailable",
} as const;

const shortAddress = (address: string) => `${address.slice(0, 4)}…${address.slice(-4)}`;

interface WalletButtonProps {
  readonly compact?: boolean;
}

export function WalletButton({ compact = false }: WalletButtonProps) {
  const { wallet, connect, disconnect } = useWallet();
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    await action().catch(() => undefined);
    setBusy(false);
  };

  if (wallet.status !== "ready") {
    return <span className="text-xs text-muted">{PENDING_LABELS[wallet.status]}</span>;
  }

  if (compact) {
    return (
      <button
        type="button"
        disabled={busy}
        onClick={() => run(wallet.kind === "external" ? disconnect : connect)}
        className={buttonStyles(wallet.kind === "external" ? "soft" : "brand", "sm")}
      >
        <WalletIcon size={14} weight="fill" />
        {wallet.kind === "external" ? shortAddress(wallet.address) : "Connect"}
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2.5 px-2.5 text-[13px]">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-white">
          <WalletIcon size={14} weight="fill" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-mono text-xs text-ink">
            {shortAddress(wallet.address)}
          </span>
          <span className="block truncate text-xs text-muted">{wallet.label} · Testnet</span>
        </span>
        {wallet.kind === "external" ? (
          <button
            type="button"
            aria-label="Disconnect wallet"
            disabled={busy}
            onClick={() => run(disconnect)}
            className="flex size-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-ink/[0.06] hover:text-ink"
          >
            <SignOutIcon size={14} />
          </button>
        ) : null}
      </div>
      {wallet.kind === "burner" ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => run(connect)}
          className={`${buttonStyles("primary", "md")} w-full`}
        >
          <WalletIcon size={16} weight="fill" />
          {busy ? "Connecting…" : "Connect wallet"}
        </button>
      ) : null}
    </div>
  );
}
