import { hash, rpc } from "@stellar/stellar-sdk";
import type {
  AssembledTransaction,
  ClientOptions,
  SignAuthEntry,
  SignTransaction,
} from "@stellar/stellar-sdk/contract";
import { Client as MandateClient } from "./generated/mandate";
import type { Mandate, Record as MandateRecord } from "./generated/mandate";
import { Client as MarketClient } from "./generated/market";
import type { Market, Side, Stake, Status } from "./generated/market";
import { Client as OracleClient } from "./generated/mock_oracle";
import { Client as UsdcClient } from "./generated/mock_usdc";
import { Client as GuardClient } from "./generated/oracle_guard";
import type { GuardedPrice } from "./generated/oracle_guard";
import { Client as RationaleClient } from "./generated/rationale";
import { Client as ReserveClient } from "./generated/reserve";
import { Client as VaultClient } from "./generated/vault";
import type { Position, Quote, Solvency } from "./generated/vault";
import { Client as VoucherClient } from "./generated/voucher";
import { contractErrorFrom, errorFromKey } from "./errors";
import { TESTNET } from "./network";
import type { Deployment } from "./network";

export interface Signer {
  readonly publicKey: string;
  readonly signTransaction: SignTransaction;
  readonly signAuthEntry?: SignAuthEntry;
}

export interface Receipt<T> {
  readonly value: T;
  readonly hash: string;
}

export interface SunnyfiOptions {
  readonly network?: Deployment;
  readonly signer?: Signer;
}

interface ResultLike<T> {
  isErr(): boolean;
  unwrap(): T;
  unwrapErr(): { message: string };
}

type Unwrapped<T> = T extends ResultLike<infer Value> ? Value : T;

const isResultLike = (value: unknown): value is ResultLike<unknown> =>
  typeof value === "object" &&
  value !== null &&
  "isErr" in value &&
  typeof value.isErr === "function";

const unwrap = <T>(value: T): Unwrapped<T> => {
  if (!isResultLike(value)) return value as Unwrapped<T>;
  if (!value.isErr()) return value.unwrap() as Unwrapped<T>;
  const { message } = value.unwrapErr();
  throw errorFromKey(message) ?? new Error(message);
};

const ensureSimulated = <T>(tx: AssembledTransaction<T>): void => {
  const simulation = tx.simulation;
  if (simulation && rpc.Api.isSimulationError(simulation)) {
    throw contractErrorFrom(simulation.error) ?? new Error(simulation.error);
  }
};

const read = <T>(tx: AssembledTransaction<T>): Unwrapped<T> => {
  ensureSimulated(tx);
  return unwrap(tx.result);
};

const send = async <T>(tx: AssembledTransaction<T>): Promise<Receipt<Unwrapped<T>>> => {
  ensureSimulated(tx);
  const preview = unwrap(tx.result);
  if (tx.isReadCall) return { value: preview, hash: "" };
  const sent = await tx.signAndSend();
  const txHash = sent.sendTransactionResponse?.hash ?? "";
  try {
    return { value: unwrap(sent.result), hash: txHash };
  } catch (error) {
    if (contractErrorFrom(String(error))) throw contractErrorFrom(String(error));
    return { value: preview, hash: txHash };
  }
};

export const rationaleHash = (text: string): Buffer => Buffer.from(hash(Buffer.from(text, "utf8")));

export const createSunnyfi = ({ network = TESTNET, signer }: SunnyfiOptions = {}) => {
  const base: ClientOptions = {
    contractId: "",
    rpcUrl: network.rpcUrl,
    networkPassphrase: network.networkPassphrase,
    ...(signer
      ? {
          publicKey: signer.publicKey,
          signTransaction: signer.signTransaction,
          ...(signer.signAuthEntry ? { signAuthEntry: signer.signAuthEntry } : {}),
        }
      : {}),
  };
  const ids = network.contracts;
  const usdc = new UsdcClient({ ...base, contractId: ids.usdc });
  const voucher = new VoucherClient({ ...base, contractId: ids.voucher });
  const vault = new VaultClient({ ...base, contractId: ids.vault });
  const reserve = new ReserveClient({ ...base, contractId: ids.reserve });
  const mandate = new MandateClient({ ...base, contractId: ids.mandate });
  const rationale = new RationaleClient({ ...base, contractId: ids.rationale });
  const market = new MarketClient({ ...base, contractId: ids.market });
  const guard = new GuardClient({ ...base, contractId: ids.guard });
  const oracle = new OracleClient({ ...base, contractId: ids.oracle });
  const backupOracle = new OracleClient({ ...base, contractId: ids.backupOracle });

  const me = (): string => {
    if (!signer) throw new Error("A signer is required for this action.");
    return signer.publicKey;
  };

  const getMarket = async (marketId: bigint): Promise<Market> =>
    read(await market.get_market({ market_id: marketId }));

  return {
    network,
    clients: {
      usdc,
      voucher,
      vault,
      reserve,
      mandate,
      rationale,
      market,
      guard,
      oracle,
      backupOracle,
    },

    usdcBalance: async (account: string): Promise<bigint> => read(await usdc.balance({ account })),
    voucherBalance: async (account: string): Promise<bigint> =>
      read(await voucher.balance({ account })),
    voucherSupply: async (): Promise<bigint> => read(await voucher.total_supply()),
    quote: async (amount: bigint, termDays: number): Promise<Quote> =>
      read(await vault.quote({ amount, term_days: termDays })),
    getSolvency: async (): Promise<Solvency> => read(await vault.solvency()),
    getPositions: async (owner: string): Promise<Position[]> =>
      read(await vault.positions({ owner })),
    getMandate: async (owner: string, agent: string): Promise<MandateRecord | undefined> =>
      read(await mandate.get({ owner, agent })) ?? undefined,
    getAgents: async (owner: string): Promise<string[]> => read(await mandate.agents({ owner })),
    getMarket,
    getMarkets: async (): Promise<Market[]> => {
      const count = Number(read(await market.market_count()));
      const ids = Array.from({ length: count }, (_, index) => BigInt(index + 1));
      return Promise.all(ids.map(getMarket));
    },
    getStake: async (marketId: bigint, owner: string): Promise<Stake> =>
      read(await market.stake({ market_id: marketId, owner })),
    getGuardedPrice: async (asset: string, timestamp: bigint): Promise<GuardedPrice> =>
      read(await guard.get_guarded_price({ asset, ts: timestamp })),
    oraclePrice: async (asset: string, timestamp: bigint): Promise<bigint | undefined> =>
      read(await oracle.price({ asset: { tag: "Other", values: [asset] }, timestamp }))?.price,
    latestPrice: async (asset: string): Promise<bigint | undefined> =>
      read(await oracle.lastprice({ asset: { tag: "Other", values: [asset] } }))?.price,
    marketConfig: async () => read(await market.config()),
    isPaused: async (): Promise<boolean> => read(await market.paused()),
    isCommitted: async (agent: string, digest: Buffer): Promise<boolean> =>
      read(await rationale.is_committed({ agent, hash: digest })),

    faucet: async (to?: string) => send(await usdc.faucet({ to: to ?? me() })),
    deposit: async (amount: bigint, termDays: number) =>
      send(await vault.deposit({ from: me(), amount, term_days: termDays })),
    withdraw: async (positionId: bigint) =>
      send(await vault.withdraw({ caller: me(), position_id: positionId })),
    harvest: async () => send(await vault.harvest()),
    redeem: async (vouchers: bigint) => send(await reserve.redeem({ from: me(), vouchers })),
    setMandate: async (agent: string, limits: Mandate) =>
      send(await mandate.set({ owner: me(), agent, mandate: limits })),
    revokeMandate: async (agent: string) => send(await mandate.revoke({ owner: me(), agent })),
    commitRationale: async (text: string) => {
      const receipt = await send(await rationale.commit({ agent: me(), text }));
      return { ...receipt, value: rationaleHash(text) };
    },
    predict: async (marketId: bigint, side: Side, amount: bigint) =>
      send(await market.predict({ from: me(), market_id: marketId, side, amount })),
    bet: async (owner: string, marketId: bigint, side: Side, amount: bigint, digest: Buffer) =>
      send(
        await market.predict_for({
          agent: me(),
          owner,
          market_id: marketId,
          side,
          amount,
          rationale_hash: digest,
        }),
      ),
    propose: async (asset: string, strike: bigint, expiry: bigint) =>
      send(await market.propose({ creator: me(), asset, strike, expiry })),
    resolve: async (marketId: bigint): Promise<Receipt<Status>> =>
      send(await market.resolve({ market_id: marketId })),
    claim: async (marketId: bigint, owner?: string) =>
      send(await market.claim({ market_id: marketId, owner: owner ?? me() })),
    pauseNew: async () => send(await market.pause_new({ caller: me() })),
    setPrices: async (
      source: "primary" | "backup",
      prices: ReadonlyMap<string, bigint>,
      timestamp: bigint,
    ) =>
      send(
        await (source === "primary" ? oracle : backupOracle).set_prices({
          assets: [...prices.keys()],
          prices: [...prices.values()],
          timestamp,
        }),
      ),
  };
};

export type Sunnyfi = ReturnType<typeof createSunnyfi>;
