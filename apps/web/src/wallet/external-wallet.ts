"use client";

import { TESTNET } from "@sunnyfi/sdk";
import type { Signer } from "@sunnyfi/sdk";
import type { StellarWalletsKit } from "@creit.tech/stellar-wallets-kit/sdk";

export interface ExternalSession {
  readonly address: string;
  readonly walletId: string;
  readonly walletName: string;
}

let ready: Promise<typeof StellarWalletsKit> | undefined;

const loadKit = (walletId?: string) => {
  ready ??= Promise.all([
    import("@creit.tech/stellar-wallets-kit/sdk"),
    import("@creit.tech/stellar-wallets-kit/modules/utils"),
    import("@creit.tech/stellar-wallets-kit/types"),
  ]).then(([{ StellarWalletsKit: kit }, { defaultModules }, { Networks }]) => {
    kit.init({
      modules: defaultModules(),
      network: Networks.TESTNET,
      ...(walletId ? { selectedWalletId: walletId } : {}),
    });
    return kit;
  });
  return ready;
};

export const connectExternal = async (): Promise<ExternalSession> => {
  const kit = await loadKit();
  const { address } = await kit.authModal();
  return {
    address,
    walletId: kit.selectedModule.productId,
    walletName: kit.selectedModule.productName,
  };
};

export const externalSigner = (session: ExternalSession): Signer => {
  const options = { networkPassphrase: TESTNET.networkPassphrase, address: session.address };
  return {
    publicKey: session.address,
    signTransaction: async (xdr) => {
      const kit = await loadKit(session.walletId);
      kit.setWallet(session.walletId);
      return kit.signTransaction(xdr, options);
    },
    signAuthEntry: async (entry) => {
      const kit = await loadKit(session.walletId);
      kit.setWallet(session.walletId);
      return kit.signAuthEntry(entry, options);
    },
  };
};

export const disconnectExternal = async (): Promise<void> => {
  if (ready) await (await ready).disconnect();
};
