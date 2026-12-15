// @ts-nocheck
import type { Record, Mandate, Error, ContractEvent } from "./types";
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
  get(
    args: { owner: string | Address; agent: string | Address },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Record | null>>;
  set(
    args: { owner: string | Address; agent: string | Address; mandate: Mandate },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<null, Error>>>;
  agents(
    args: { owner: string | Address },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Array<string>>>;
  revoke(
    args: { owner: string | Address; agent: string | Address },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<null, Error>>>;
  is_agent(
    args: { owner: string | Address; agent: string | Address },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<boolean>>;
  link_market(
    args: { market: string | Address },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<null, Error>>>;
  check_and_record(
    args: {
      owner: string | Address;
      agent: string | Address;
      asset: string;
      market_id: bigint;
      amount: bigint;
      expiry: bigint;
    },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<null, Error>>>;
}

export class Client extends ContractClient {
  constructor(public readonly options: ContractClientOptions) {
    super(
      new Spec([
        "AAAAAQAAAAAAAAAAAAAABlJlY29yZAAAAAAABQAAAAAAAAAJZGF5X3N0YXJ0AAAAAAAABgAAAAAAAAAHbWFuZGF0ZQAAAAfQAAAAB01hbmRhdGUAAAAAAAAAAAdtYXJrZXRzAAAAA+wAAAAGAAAH0AAAAAtNYXJrZXRTcGVuZAAAAAAAAAAAB3Jldm9rZWQAAAAAAQAAAAAAAAALc3BlbnRfdG9kYXkAAAAACw==",
        "AAAABQAAAAAAAAAAAAAACk1hbmRhdGVTZXQAAAAAAAEAAAALbWFuZGF0ZV9zZXQAAAAAAwAAAAAAAAAFb3duZXIAAAAAAAATAAAAAQAAAAAAAAAFYWdlbnQAAAAAAAATAAAAAQAAAAAAAAAHbWFuZGF0ZQAAAAfQAAAAB01hbmRhdGUAAAAAAAAAAAI=",
        "AAAAAQAAAAAAAAAAAAAAC01hcmtldFNwZW5kAAAAAAIAAAAAAAAABmV4cGlyeQAAAAAABgAAAAAAAAAFc3BlbnQAAAAAAAAL",
        "AAAABQAAAAAAAAAAAAAAE01hbmRhdGVSZXZva2VkRXZlbnQAAAAAAQAAABVtYW5kYXRlX3Jldm9rZWRfZXZlbnQAAAAAAAACAAAAAAAAAAVvd25lcgAAAAAAABMAAAABAAAAAAAAAAVhZ2VudAAAAAAAABMAAAABAAAAAg==",
        "AAAAAAAAAAAAAAADZ2V0AAAAAAIAAAAAAAAABW93bmVyAAAAAAAAEwAAAAAAAAAFYWdlbnQAAAAAAAATAAAAAQAAA+gAAAfQAAAABlJlY29yZAAA",
        "AAAAAAAAAAAAAAADc2V0AAAAAAMAAAAAAAAABW93bmVyAAAAAAAAEwAAAAAAAAAFYWdlbnQAAAAAAAATAAAAAAAAAAdtYW5kYXRlAAAAB9AAAAAHTWFuZGF0ZQAAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA",
        "AAAAAAAAAAAAAAAGYWdlbnRzAAAAAAABAAAAAAAAAAVvd25lcgAAAAAAABMAAAABAAAD6gAAABM=",
        "AAAAAAAAAAAAAAAGcmV2b2tlAAAAAAACAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAABWFnZW50AAAAAAAAEwAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAAAAAAAIaXNfYWdlbnQAAAACAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAABWFnZW50AAAAAAAAEwAAAAEAAAAB",
        "AAAAAAAAAAAAAAALbGlua19tYXJrZXQAAAAAAQAAAAAAAAAGbWFya2V0AAAAAAATAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAANX19jb25zdHJ1Y3RvcgAAAAAAAAIAAAAAAAAABWFkbWluAAAAAAAAEwAAAAAAAAAHdm91Y2hlcgAAAAATAAAAAA==",
        "AAAAAAAAAAAAAAAQY2hlY2tfYW5kX3JlY29yZAAAAAYAAAAAAAAABW93bmVyAAAAAAAAEwAAAAAAAAAFYWdlbnQAAAAAAAATAAAAAAAAAAVhc3NldAAAAAAAABEAAAAAAAAACW1hcmtldF9pZAAAAAAAAAYAAAAAAAAABmFtb3VudAAAAAAACwAAAAAAAAAGZXhwaXJ5AAAAAAAGAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAAHAAAAAAAAAAPRWFybHlXaXRoZHJhd2FsAAAAAAEAAAAAAAAAFEluc3VmZmljaWVudFZvdWNoZXJzAAAAAgAAAAAAAAAOQ292ZXJhZ2VUb29Mb3cAAAAAAAMAAAAAAAAAClN0YWxlUHJpY2UAAAAAAAQAAAAAAAAADlByaWNlRGV2aWF0aW9uAAAAAAAFAAAAAAAAAA5DaXJjdWl0QnJlYWtlcgAAAAAABgAAAAAAAAAPTWFuZGF0ZUV4Y2VlZGVkAAAAAAcAAAAAAAAADk1hbmRhdGVSZXZva2VkAAAAAAAIAAAAAAAAAA1CZXR0aW5nQ2xvc2VkAAAAAAAACQAAAAAAAAARQXNzZXROb3RJbk1hbmRhdGUAAAAAAAAKAAAAAAAAABBNaXNzaW5nUmF0aW9uYWxlAAAACwAAAAAAAAAPQWdlbnROb3RBbGxvd2VkAAAAAAwAAAAAAAAAE01hcmtldE5vdFJlc29sdmFibGUAAAAADQAAAAAAAAAMVW5hdXRob3JpemVkAAAAZAAAAAAAAAANSW52YWxpZEFtb3VudAAAAAAAAGUAAAAAAAAACE5vdEZvdW5kAAAAZgAAAAAAAAALSW52YWxpZFRlcm0AAAAAZwAAAAAAAAAKTm90TWF0dXJlZAAAAAAAaAAAAAAAAAAGUGF1c2VkAAAAAABpAAAAAAAAAAdOb1ByaWNlAAAAAGoAAAAAAAAACFRvb0Vhcmx5AAAAawAAAAAAAAAOTm90aGluZ1RvQ2xhaW0AAAAAAGwAAAAAAAAAElRyYW5zZmVyUmVzdHJpY3RlZAAAAAAAbQAAAAAAAAAORmF1Y2V0Q29vbGRvd24AAAAAAG4AAAAAAAAADkludmFsaWRNYW5kYXRlAAAAAABvAAAAAAAAAAlOb3RMaW5rZWQAAAAAAABwAAAAAAAAAA1BbHJlYWR5Q2xvc2VkAAAAAAAAcQAAAAAAAAAQSW52YWxpZFJhdGlvbmFsZQAAAHI=",
        "AAAAAQAAAAAAAAAAAAAAB01hbmRhdGUAAAAABgAAAAAAAAAGYXNzZXRzAAAAAAPqAAAAEQAAAAAAAAAKZXhwaXJlc19hdAAAAAAABgAAAAAAAAAQbWF4X29wZW5fbWFya2V0cwAAAAQAAAAAAAAAC21heF9wZXJfZGF5AAAAAAsAAAAAAAAADm1heF9wZXJfbWFya2V0AAAAAAALAAAAAAAAABVtaW5fc2Vjb25kc190b19leHBpcnkAAAAAAAAG",
      ]),
      options,
    );
  }

  static deploy<T = Client>(
    args: { admin: string | Address; voucher: string | Address },
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & { salt?: Uint8Array; address?: string } & (
        | { wasmHash: Uint8Array | string; format?: "hex" | "base64"; externalRef?: never }
        | { externalRef: ExternalExecutableRef; wasmHash?: never; format?: never }
      ),
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(args, options);
  }
  public readonly fromJson = {
    get: this.txFromJson<Record | null>,
    set: this.txFromJson<Result<null, Error>>,
    agents: this.txFromJson<Array<string>>,
    revoke: this.txFromJson<Result<null, Error>>,
    is_agent: this.txFromJson<boolean>,
    link_market: this.txFromJson<Result<null, Error>>,
    check_and_record: this.txFromJson<Result<null, Error>>,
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
   * Build a topics filter row for the "MandateSet" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  mandateSetEventFilter(topicValues?: {
    owner?: string | Address;
    agent?: string | Address;
  }): string[] {
    return this.spec.eventTopicFilter("MandateSet", topicValues);
  }
  /**
   * Build a topics filter row for the "MandateRevokedEvent" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  mandateRevokedEventEventFilter(topicValues?: {
    owner?: string | Address;
    agent?: string | Address;
  }): string[] {
    return this.spec.eventTopicFilter("MandateRevokedEvent", topicValues);
  }
}
