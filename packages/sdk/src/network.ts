import testnet from "./testnet.json";

export interface Deployment {
  readonly network: string;
  readonly rpcUrl: string;
  readonly networkPassphrase: string;
  readonly secondsPerDay: number;
  readonly deployedLedger: number;
  readonly accounts: {
    readonly admin: string;
    readonly keeper: string;
    readonly feeder: string;
    readonly creator: string;
    readonly autopilot: string;
  };
  readonly contracts: {
    readonly usdc: string;
    readonly voucher: string;
    readonly yieldSource: string;
    readonly vault: string;
    readonly reserve: string;
    readonly mandate: string;
    readonly rationale: string;
    readonly oracle: string;
    readonly backupOracle: string;
    readonly guard: string;
    readonly market: string;
  };
}

export const TESTNET: Deployment = testnet;

export const explorerTxUrl = (hash: string): string =>
  `https://stellar.expert/explorer/testnet/tx/${hash}`;

export const explorerContractUrl = (id: string): string =>
  `https://stellar.expert/explorer/testnet/contract/${id}`;
