// @ts-nocheck
import type { Error, Stake, MarketConfig, Side, Status, Market, ContractEvent } from "./types";
import { Spec, Client as ContractClient } from "@stellar/stellar-sdk/contract";
import type {
  Result,
  AssembledTransaction,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  ExternalExecutableRef,
} from "@stellar/stellar-sdk/contract";
import type { Address, xdr } from "@stellar/stellar-sdk";

export interface Client {
  claim(
    args: { market_id: bigint; owner: string | Address },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<bigint, Error>>>;
  stake(
    args: { market_id: bigint; owner: string | Address },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Stake>>;
  config(options?: MethodOptions): Promise<AssembledTransaction<MarketConfig>>;
  paused(options?: MethodOptions): Promise<AssembledTransaction<boolean>>;
  predict(
    args: { from: string | Address; market_id: bigint; side: Side; amount: bigint },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<null, Error>>>;
  propose(
    args: { creator: string | Address; asset: string; strike: bigint; expiry: bigint },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<bigint, Error>>>;
  resolve(
    args: { market_id: bigint },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<Status, Error>>>;
  unpause(options?: MethodOptions): Promise<AssembledTransaction<void>>;
  pause_new(
    args: { caller: string | Address },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<null, Error>>>;
  get_market(
    args: { market_id: bigint },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<Market, Error>>>;
  set_config(
    args: { config: MarketConfig },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<void>>;
  predict_for(
    args: {
      agent: string | Address;
      owner: string | Address;
      market_id: bigint;
      side: Side;
      amount: bigint;
      rationale_hash: Uint8Array;
    },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<null, Error>>>;
  market_count(options?: MethodOptions): Promise<AssembledTransaction<bigint>>;
  open_markets(options?: MethodOptions): Promise<AssembledTransaction<number>>;
}

export class Client extends ContractClient {
  constructor(public readonly options: ContractClientOptions) {
    super(
      new Spec([
        "AAAAAQAAAAAAAAAAAAAABVN0YWtlAAAAAAAAAgAAAAAAAAACbm8AAAAAAAsAAAAAAAAAA3llcwAAAAAL",
        "AAAAAQAAAAAAAAAAAAAABk1hcmtldAAAAAAADAAAAAAAAAAFYXNzZXQAAAAAAAARAAAAAAAAAARib25kAAAACwAAAAAAAAAIY2xvc2VfYXQAAAAGAAAAAAAAAAdjcmVhdG9yAAAAABMAAAAAAAAABmV4cGlyeQAAAAAABgAAAAAAAAADZmVlAAAAAAsAAAAAAAAAAmlkAAAAAAAGAAAAAAAAAAdub19wb29sAAAAAAsAAAAAAAAADHNldHRsZV9wcmljZQAAAAsAAAAAAAAABnN0YXR1cwAAAAAH0AAAAAZTdGF0dXMAAAAAAAAAAAAGc3RyaWtlAAAAAAALAAAAAAAAAAh5ZXNfcG9vbAAAAAs=",
        "AAAAAgAAAAAAAAAAAAAABlN0YXR1cwAAAAAAAwAAAAAAAAAAAAAABE9wZW4AAAABAAAAAAAAAAhSZXNvbHZlZAAAAAEAAAfQAAAABFNpZGUAAAAAAAAAAAAAAARWb2lk",
        "AAAABQAAAAAAAAAAAAAAB0NsYWltZWQAAAAAAQAAAAdjbGFpbWVkAAAAAAMAAAAAAAAACW1hcmtldF9pZAAAAAAAAAYAAAABAAAAAAAAAAVvd25lcgAAAAAAABMAAAABAAAAAAAAAAZwYXlvdXQAAAAAAAsAAAAAAAAAAg==",
        "AAAABQAAAAAAAAAAAAAAB1NldHRsZWQAAAAAAQAAAAdzZXR0bGVkAAAAAAQAAAAAAAAACW1hcmtldF9pZAAAAAAAAAYAAAABAAAAAAAAAAZzdGF0dXMAAAAAB9AAAAAGU3RhdHVzAAAAAAAAAAAAAAAAAAVwcmljZQAAAAAAAAsAAAAAAAAAAAAAAANmZWUAAAAACwAAAAAAAAAC",
        "AAAABQAAAAAAAAAAAAAACFByb3Bvc2VkAAAAAQAAAAhwcm9wb3NlZAAAAAUAAAAAAAAACW1hcmtldF9pZAAAAAAAAAYAAAABAAAAAAAAAAdjcmVhdG9yAAAAABMAAAAAAAAAAAAAAAVhc3NldAAAAAAAABEAAAAAAAAAAAAAAAZzdHJpa2UAAAAAAAsAAAAAAAAAAAAAAAZleHBpcnkAAAAAAAYAAAAAAAAAAg==",
        "AAAABQAAAAAAAAAAAAAACVByZWRpY3RlZAAAAAAAAAEAAAAJcHJlZGljdGVkAAAAAAAABQAAAAAAAAAJbWFya2V0X2lkAAAAAAAABgAAAAEAAAAAAAAABW93bmVyAAAAAAAAEwAAAAEAAAAAAAAABWFnZW50AAAAAAAD6AAAABMAAAAAAAAAAAAAAARzaWRlAAAH0AAAAARTaWRlAAAAAAAAAAAAAAAGYW1vdW50AAAAAAALAAAAAAAAAAI=",
        "AAAAAQAAAAAAAAAAAAAADE1hcmtldENvbmZpZwAAAAkAAAAAAAAABGJvbmQAAAALAAAAAAAAAAxjbG9zZV9iZWZvcmUAAAAGAAAAAAAAAAdmZWVfYnBzAAAAAAsAAAAAAAAADG1heF9kdXJhdGlvbgAAAAYAAAAAAAAACG1heF9vcGVuAAAABAAAAAAAAAAMbWluX2R1cmF0aW9uAAAABgAAAAAAAAANcmVzb2x2ZV9kZWxheQAAAAAAAAYAAAAAAAAAD3N0cmlrZV9iYW5kX2JwcwAAAAALAAAAAAAAAAp2b2lkX2FmdGVyAAAAAAAG",
        "AAAAAAAAAAAAAAAFY2xhaW0AAAAAAAACAAAAAAAAAAltYXJrZXRfaWQAAAAAAAAGAAAAAAAAAAVvd25lcgAAAAAAABMAAAABAAAD6QAAAAsAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAAAAAAAFc3Rha2UAAAAAAAACAAAAAAAAAAltYXJrZXRfaWQAAAAAAAAGAAAAAAAAAAVvd25lcgAAAAAAABMAAAABAAAH0AAAAAVTdGFrZQAAAA==",
        "AAAAAAAAAAAAAAAGY29uZmlnAAAAAAAAAAAAAQAAB9AAAAAMTWFya2V0Q29uZmln",
        "AAAAAAAAAAAAAAAGcGF1c2VkAAAAAAAAAAAAAQAAAAE=",
        "AAAAAAAAAAAAAAAHcHJlZGljdAAAAAAEAAAAAAAAAARmcm9tAAAAEwAAAAAAAAAJbWFya2V0X2lkAAAAAAAABgAAAAAAAAAEc2lkZQAAB9AAAAAEU2lkZQAAAAAAAAAGYW1vdW50AAAAAAALAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAHcHJvcG9zZQAAAAAEAAAAAAAAAAdjcmVhdG9yAAAAABMAAAAAAAAABWFzc2V0AAAAAAAAEQAAAAAAAAAGc3RyaWtlAAAAAAALAAAAAAAAAAZleHBpcnkAAAAAAAYAAAABAAAD6QAAAAYAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAAAAAAAHcmVzb2x2ZQAAAAABAAAAAAAAAAltYXJrZXRfaWQAAAAAAAAGAAAAAQAAA+kAAAfQAAAABlN0YXR1cwAAAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAHdW5wYXVzZQAAAAAAAAAAAA==",
        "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",
      ]),
      options,
    );
  }

  static deploy<T = Client>(
    args: {
      admin: string | Address;
      voucher: string | Address;
      mandate: string | Address;
      rationale: string | Address;
      guard: string | Address;
      keeper: string | Address;
      config: MarketConfig;
    },
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & { salt?: Uint8Array; address?: string } & (
        | { wasmHash: Uint8Array | string; format?: "hex" | "base64"; externalRef?: never }
        | { externalRef: ExternalExecutableRef; wasmHash?: never; format?: never }
      ),
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(args, options);
  }
  public readonly fromJson = {
    claim: this.txFromJson<Result<bigint, Error>>,
    stake: this.txFromJson<Stake>,
    config: this.txFromJson<MarketConfig>,
    paused: this.txFromJson<boolean>,
    predict: this.txFromJson<Result<null, Error>>,
    propose: this.txFromJson<Result<bigint, Error>>,
    resolve: this.txFromJson<Result<Status, Error>>,
    unpause: this.txFromJson<void>,
    pause_new: this.txFromJson<Result<null, Error>>,
    get_market: this.txFromJson<Result<Market, Error>>,
    set_config: this.txFromJson<void>,
    predict_for: this.txFromJson<Result<null, Error>>,
    market_count: this.txFromJson<bigint>,
    open_markets: this.txFromJson<number>,
  };

  /** @deprecated Use fromJson instead. */
  public readonly fromJSON = this.fromJson;

  /**
   * Parse a raw contract event (topics + data) into a typed {@link ContractEvent}.
   */
  parseEvent(topics: xdr.ScVal[] | string[], data: xdr.ScVal | string): ContractEvent | undefined {
    return this.spec.parseEvent(topics, data) as ContractEvent | undefined;
  }
  /**
   * Build a topics filter row for the "Claimed" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  claimedEventFilter(topicValues?: { market_id?: bigint; owner?: string | Address }): string[] {
    return this.spec.eventTopicFilter("Claimed", topicValues);
  }
  /**
   * Build a topics filter row for the "Settled" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  settledEventFilter(topicValues?: { market_id?: bigint }): string[] {
    return this.spec.eventTopicFilter("Settled", topicValues);
  }
  /**
   * Build a topics filter row for the "Proposed" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  proposedEventFilter(topicValues?: { market_id?: bigint }): string[] {
    return this.spec.eventTopicFilter("Proposed", topicValues);
  }
  /**
   * Build a topics filter row for the "Predicted" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  predictedEventFilter(topicValues?: { market_id?: bigint; owner?: string | Address }): string[] {
    return this.spec.eventTopicFilter("Predicted", topicValues);
  }
}
