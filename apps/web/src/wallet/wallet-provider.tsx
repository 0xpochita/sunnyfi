"use client";

import { createBurnerSecret, createSunnyfi, fundWithFriendbot, keypairSigner } from "@sunnyfi/sdk";
import type { Sunnyfi } from "@sunnyfi/sdk";
import { useRouter } from "next/navigation";
import { createContext, use, useEffect, useState } from "react";
import type { ReactNode } from "react";

const STORAGE_KEY = "sunnyfi.testnet.burner";
const VIEWER_COOKIE = "sunnyfi_account";
const ONE_YEAR_SECONDS = 31_536_000;

export type WalletState =
  | { readonly status: "loading" | "creating" }
  | { readonly status: "ready"; readonly address: string; readonly sunny: Sunnyfi }
  | { readonly status: "error"; readonly message: string };

interface WalletContextValue {
  readonly wallet: WalletState;
  readonly refresh: () => Promise<void>;
}

const WalletContext = createContext<WalletContextValue>({
  wallet: { status: "loading" },
  refresh: async () => undefined,
});

const readSecret = (): string | null => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const saveSecret = (secret: string): void => {
  try {
    localStorage.setItem(STORAGE_KEY, secret);
  } catch {
    return;
  }
};

const ensureSecret = async (onCreate: () => void): Promise<string> => {
  const existing = readSecret();
  if (existing) return existing;
  onCreate();
  const secret = createBurnerSecret();
  await fundWithFriendbot(keypairSigner(secret).publicKey);
  saveSecret(secret);
  return secret;
};

interface WalletProviderProps {
  readonly viewer: string | undefined;
  readonly refresh: () => Promise<void>;
  readonly children: ReactNode;
}

export function WalletProvider({ viewer, refresh, children }: WalletProviderProps) {
  const router = useRouter();
  const [wallet, setWallet] = useState<WalletState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    ensureSecret(() => setWallet({ status: "creating" }))
      .then((secret) => {
        if (cancelled) return;
        const signer = keypairSigner(secret);
        setWallet({ status: "ready", address: signer.publicKey, sunny: createSunnyfi({ signer }) });
        if (viewer === signer.publicKey) return;
        document.cookie = `${VIEWER_COOKIE}=${signer.publicKey}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
        router.refresh();
      })
      .catch((error: unknown) => {
        if (!cancelled) setWallet({ status: "error", message: String(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [router, viewer]);

  return <WalletContext value={{ wallet, refresh }}>{children}</WalletContext>;
}

export const useWallet = (): WalletContextValue => use(WalletContext);
