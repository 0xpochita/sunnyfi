// @ts-nocheck
import type { Error, Quote, Position, Solvency, ContractEvent } from "./types";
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
  link(
    args: { reserve: string | Address; mandate: string | Address },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<null, Error>>>;
  quote(
    args: { amount: bigint; term_days: number },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<Quote, Error>>>;
  deposit(
    args: { from: string | Address; amount: bigint; term_days: number },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<bigint, Error>>>;
  harvest(options?: MethodOptions): Promise<AssembledTransaction<Result<bigint, Error>>>;
  position(
    args: { position_id: bigint },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Position | null>>;
  solvency(options?: MethodOptions): Promise<AssembledTransaction<Result<Solvency, Error>>>;
  withdraw(
    args: { caller: string | Address; position_id: bigint },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<bigint, Error>>>;
  positions(
    args: { owner: string | Address },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Array<Position>>>;
  has_matured(
    args: { owner: string | Address },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<boolean>>;
  seconds_per_day(options?: MethodOptions): Promise<AssembledTransaction<bigint>>;
}

export class Client extends ContractClient {
  constructor(public readonly options: ContractClientOptions) {
    super(
      new Spec([
        "AAAAAQAAAAAAAAAAAAAABVF1b3RlAAAAAAAAAwAAAAAAAAADYXByAAAAAAsAAAAAAAAADmV4cGVjdGVkX3lpZWxkAAAAAAALAAAAAAAAAAh2b3VjaGVycwAAAAs=",
        "AAAAAQAAAAAAAAAAAAAACFBvc2l0aW9uAAAACgAAAAAAAAADYXByAAAAAAsAAAAAAAAADmV4cGVjdGVkX3lpZWxkAAAAAAALAAAAAAAAAAJpZAAAAAAABgAAAAAAAAAKbWF0dXJlc19hdAAAAAAABgAAAAAAAAAJb3BlbmVkX2F0AAAAAAAABgAAAAAAAAAFb3duZXIAAAAAAAATAAAAAAAAAAlwcmluY2lwYWwAAAAAAAALAAAAAAAAAAl0ZXJtX2RheXMAAAAAAAAEAAAAAAAAAAh2b3VjaGVycwAAAAsAAAAAAAAACXdpdGhkcmF3bgAAAAAAAAE=",
        "AAAAAQAAAAAAAAAAAAAACFNvbHZlbmN5AAAABgAAAAAAAAAMY292ZXJhZ2VfYnBzAAAACwAAAAAAAAALb3V0c3RhbmRpbmcAAAAACwAAAAAAAAAOcG9zaXRpb25fdmFsdWUAAAAAAAsAAAAAAAAACXByaW5jaXBhbAAAAAAAAAsAAAAAAAAACXByb2plY3RlZAAAAAAAAAsAAAAAAAAAB3Jlc2VydmUAAAAACw==",
        "AAAABQAAAAAAAAAAAAAACURlcG9zaXRlZAAAAAAAAAEAAAAJZGVwb3NpdGVkAAAAAAAABgAAAAAAAAAFb3duZXIAAAAAAAATAAAAAQAAAAAAAAALcG9zaXRpb25faWQAAAAABgAAAAAAAAAAAAAACXByaW5jaXBhbAAAAAAAAAsAAAAAAAAAAAAAAAl0ZXJtX2RheXMAAAAAAAAEAAAAAAAAAAAAAAAIdm91Y2hlcnMAAAALAAAAAAAAAAAAAAAKbWF0dXJlc19hdAAAAAAABgAAAAAAAAAC",
        "AAAABQAAAAAAAAAAAAAACUhhcnZlc3RlZAAAAAAAAAEAAAAJaGFydmVzdGVkAAAAAAAAAQAAAAAAAAAGYW1vdW50AAAAAAALAAAAAAAAAAI=",
        "AAAABQAAAAAAAAAAAAAACVdpdGhkcmF3bgAAAAAAAAEAAAAJd2l0aGRyYXduAAAAAAAAAwAAAAAAAAAFb3duZXIAAAAAAAATAAAAAQAAAAAAAAALcG9zaXRpb25faWQAAAAABgAAAAAAAAAAAAAACXByaW5jaXBhbAAAAAAAAAsAAAAAAAAAAg==",
        "AAAAAAAAAAAAAAAEbGluawAAAAIAAAAAAAAAB3Jlc2VydmUAAAAAEwAAAAAAAAAHbWFuZGF0ZQAAAAATAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAFcXVvdGUAAAAAAAACAAAAAAAAAAZhbW91bnQAAAAAAAsAAAAAAAAACXRlcm1fZGF5cwAAAAAAAAQAAAABAAAD6QAAB9AAAAAFUXVvdGUAAAAAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAAAAAAAHZGVwb3NpdAAAAAADAAAAAAAAAARmcm9tAAAAEwAAAAAAAAAGYW1vdW50AAAAAAALAAAAAAAAAAl0ZXJtX2RheXMAAAAAAAAEAAAAAQAAA+kAAAAGAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAHaGFydmVzdAAAAAAAAAAAAQAAA+kAAAALAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAIcG9zaXRpb24AAAABAAAAAAAAAAtwb3NpdGlvbl9pZAAAAAAGAAAAAQAAA+gAAAfQAAAACFBvc2l0aW9u",
        "AAAAAAAAAAAAAAAIc29sdmVuY3kAAAAAAAAAAQAAA+kAAAfQAAAACFNvbHZlbmN5AAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAId2l0aGRyYXcAAAACAAAAAAAAAAZjYWxsZXIAAAAAABMAAAAAAAAAC3Bvc2l0aW9uX2lkAAAAAAYAAAABAAAD6QAAAAsAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAAAAAAAJcG9zaXRpb25zAAAAAAAAAQAAAAAAAAAFb3duZXIAAAAAAAATAAAAAQAAA+oAAAfQAAAACFBvc2l0aW9u",
        "AAAAAAAAAAAAAAALaGFzX21hdHVyZWQAAAAAAQAAAAAAAAAFb3duZXIAAAAAAAATAAAAAQAAAAE=",
        "AAAAAAAAAAAAAAANX19jb25zdHJ1Y3RvcgAAAAAAAAYAAAAAAAAABWFkbWluAAAAAAAAEwAAAAAAAAAEdXNkYwAAABMAAAAAAAAAB3ZvdWNoZXIAAAAAEwAAAAAAAAAMeWllbGRfc291cmNlAAAAEwAAAAAAAAAPc2Vjb25kc19wZXJfZGF5AAAAAAYAAAAAAAAAB21heF9hcHIAAAAACwAAAAA=",
        "AAAAAAAAAAAAAAAPc2Vjb25kc19wZXJfZGF5AAAAAAAAAAABAAAABg==",
        "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAAHAAAAAAAAAAPRWFybHlXaXRoZHJhd2FsAAAAAAEAAAAAAAAAFEluc3VmZmljaWVudFZvdWNoZXJzAAAAAgAAAAAAAAAOQ292ZXJhZ2VUb29Mb3cAAAAAAAMAAAAAAAAAClN0YWxlUHJpY2UAAAAAAAQAAAAAAAAADlByaWNlRGV2aWF0aW9uAAAAAAAFAAAAAAAAAA5DaXJjdWl0QnJlYWtlcgAAAAAABgAAAAAAAAAPTWFuZGF0ZUV4Y2VlZGVkAAAAAAcAAAAAAAAADk1hbmRhdGVSZXZva2VkAAAAAAAIAAAAAAAAAA1CZXR0aW5nQ2xvc2VkAAAAAAAACQAAAAAAAAARQXNzZXROb3RJbk1hbmRhdGUAAAAAAAAKAAAAAAAAABBNaXNzaW5nUmF0aW9uYWxlAAAACwAAAAAAAAAPQWdlbnROb3RBbGxvd2VkAAAAAAwAAAAAAAAAE01hcmtldE5vdFJlc29sdmFibGUAAAAADQAAAAAAAAAMVW5hdXRob3JpemVkAAAAZAAAAAAAAAANSW52YWxpZEFtb3VudAAAAAAAAGUAAAAAAAAACE5vdEZvdW5kAAAAZgAAAAAAAAALSW52YWxpZFRlcm0AAAAAZwAAAAAAAAAKTm90TWF0dXJlZAAAAAAAaAAAAAAAAAAGUGF1c2VkAAAAAABpAAAAAAAAAAdOb1ByaWNlAAAAAGoAAAAAAAAACFRvb0Vhcmx5AAAAawAAAAAAAAAOTm90aGluZ1RvQ2xhaW0AAAAAAGwAAAAAAAAAElRyYW5zZmVyUmVzdHJpY3RlZAAAAAAAbQAAAAAAAAAORmF1Y2V0Q29vbGRvd24AAAAAAG4AAAAAAAAADkludmFsaWRNYW5kYXRlAAAAAABvAAAAAAAAAAlOb3RMaW5rZWQAAAAAAABwAAAAAAAAAA1BbHJlYWR5Q2xvc2VkAAAAAAAAcQAAAAAAAAAQSW52YWxpZFJhdGlvbmFsZQAAAHI=",
      ]),
      options,
    );
  }

  static deploy<T = Client>(
    args: {
      admin: string | Address;
      usdc: string | Address;
      voucher: string | Address;
      yield_source: string | Address;
      seconds_per_day: bigint;
      max_apr: bigint;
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
    link: this.txFromJson<Result<null, Error>>,
    quote: this.txFromJson<Result<Quote, Error>>,
    deposit: this.txFromJson<Result<bigint, Error>>,
    harvest: this.txFromJson<Result<bigint, Error>>,
    position: this.txFromJson<Position | null>,
    solvency: this.txFromJson<Result<Solvency, Error>>,
    withdraw: this.txFromJson<Result<bigint, Error>>,
    positions: this.txFromJson<Array<Position>>,
    has_matured: this.txFromJson<boolean>,
    seconds_per_day: this.txFromJson<bigint>,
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
   * Build a topics filter row for the "Deposited" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  depositedEventFilter(topicValues?: { owner?: string | Address }): string[] {
    return this.spec.eventTopicFilter("Deposited", topicValues);
  }
  /**
   * Build a topics filter row for the "Harvested" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  harvestedEventFilter(): string[] {
    return this.spec.eventTopicFilter("Harvested");
  }
  /**
   * Build a topics filter row for the "Withdrawn" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  withdrawnEventFilter(topicValues?: { owner?: string | Address }): string[] {
    return this.spec.eventTopicFilter("Withdrawn", topicValues);
  }
}
