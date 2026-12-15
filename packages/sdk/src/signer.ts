import { Keypair } from "@stellar/stellar-sdk";
import { basicNodeSigner } from "@stellar/stellar-sdk/contract";
import { TESTNET } from "./network";
import type { Deployment } from "./network";
import type { Signer } from "./sunnyfi";

export const keypairSigner = (secret: string, network: Deployment = TESTNET): Signer => {
  const keypair = Keypair.fromSecret(secret);
  const { signTransaction, signAuthEntry } = basicNodeSigner(keypair, network.networkPassphrase);
  return { publicKey: keypair.publicKey(), signTransaction, signAuthEntry };
};

export const FRIENDBOT_URL = "https://friendbot.stellar.org";

export const fundWithFriendbot = async (publicKey: string): Promise<void> => {
  const response = await fetch(`${FRIENDBOT_URL}?addr=${encodeURIComponent(publicKey)}`);
  if (!response.ok && response.status !== 400) {
    throw new Error(`Friendbot failed with ${response.status}`);
  }
};

export const createBurnerSecret = (): string => Keypair.random().secret();
