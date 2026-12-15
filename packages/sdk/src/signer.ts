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
