"use client";

import { createBurnerSecret, createSunnyfi, fundWithFriendbot, keypairSigner } from "@sunnyfi/sdk";
import type { Signer, Sunnyfi } from "@sunnyfi/sdk";
import { useRouter } from "next/navigation";
import { createContext, use, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { connectExternal, disconnectExternal, externalSigner } from "./external-wallet";
import type { ExternalSession } from "./external-wallet";

const BURNER_KEY = "sunnyfi.testnet.burner";
const EXTERNAL_KEY = "sunnyfi.testnet.wallet";
const VIEWER_COOKIE = "sunnyfi_account";
const ONE_YEAR_SECONDS = 31_536_000;

export type WalletKind = "burner" | "external";

export type WalletState =
  | { readonly status: "loading" | "creating" }
  | {
      readonly status: "ready";
      readonly kind: WalletKind;
      readonly label: string;
      readonly address: string;
      readonly sunny: Sunnyfi;
    }
  | { readonly status: "error"; readonly message: string };

interface WalletContextValue {
  readonly wallet: WalletState;
  readonly refresh: () => Promise<void>;
  readonly connect: () => Promise<void>;
  readonly disconnect: () => Promise<void>;
}

const WalletContext = createContext<WalletContextValue>({
  wallet: { status: "loading" },
  refresh: async () => undefined,
  connect: async () => undefined,
  disconnect: async () => undefined,
});

const readStorage = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeStorage = (key: string, value: string | null): void => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    return;
  }
};

const readSession = (): ExternalSession | undefined => {
  const raw = readStorage(EXTERNAL_KEY);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as ExternalSession;
  } catch {
    return undefined;
  }
};

const ensureBurner = async (onCreate: () => void): Promise<string> => {
  const existing = readStorage(BURNER_KEY);
  if (existing) return existing;
  onCreate();
  const secret = createBurnerSecret();
  await fundWithFriendbot(keypairSigner(secret).publicKey);
  writeStorage(BURNER_KEY, secret);
  return secret;
};

const readyState = (kind: WalletKind, label: string, signer: Signer): WalletState => ({
  status: "ready",
  kind,
  label,
  address: signer.publicKey,
  sunny: createSunnyfi({ signer }),
});

const currentViewer = (): string | undefined =>
  document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${VIEWER_COOKIE}=`))
    ?.slice(VIEWER_COOKIE.length + 1);

const syncViewer = (state: WalletState): boolean => {
  if (state.status !== "ready" || state.address === currentViewer()) return false;
  document.cookie = `${VIEWER_COOKIE}=${state.address}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
  return true;
};

interface WalletProviderProps {
  readonly refresh: () => Promise<void>;
  readonly children: ReactNode;
}

export function WalletProvider({ refresh, children }: WalletProviderProps) {
  const router = useRouter();
  const [wallet, setWallet] = useState<WalletState>({ status: "loading" });

  const adopt = (state: WalletState) => {
    setWallet(state);
    if (syncViewer(state)) router.refresh();
  };

  useEffect(() => {
    let cancelled = false;
    const session = readSession();
    const start = session
      ? Promise.resolve(readyState("external", session.walletName, externalSigner(session)))
      : ensureBurner(() => setWallet({ status: "creating" })).then((secret) =>
          readyState("burner", "Burner wallet", keypairSigner(secret)),
        );
    start
      .then((state) => {
        if (cancelled) return;
        setWallet(state);
        if (syncViewer(state)) router.refresh();
      })
      .catch((error: unknown) => {
        if (!cancelled) setWallet({ status: "error", message: String(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const connect = async () => {
    const session = await connectExternal();
    await fundWithFriendbot(session.address).catch(() => undefined);
    writeStorage(EXTERNAL_KEY, JSON.stringify(session));
    adopt(readyState("external", session.walletName, externalSigner(session)));
  };

  const disconnect = async () => {
    await disconnectExternal().catch(() => undefined);
    writeStorage(EXTERNAL_KEY, null);
    const secret = await ensureBurner(() => setWallet({ status: "creating" }));
    adopt(readyState("burner", "Burner wallet", keypairSigner(secret)));
  };

  return <WalletContext value={{ wallet, refresh, connect, disconnect }}>{children}</WalletContext>;
}

export const useWallet = (): WalletContextValue => use(WalletContext);
