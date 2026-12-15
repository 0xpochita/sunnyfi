// @ts-nocheck
import type { Error, ContractEvent } from "./types";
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
  commit(
    args: { agent: string | Address; text: string },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<Uint8Array, Error>>>;
  consume(
    args: { agent: string | Address; hash: Uint8Array },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<null, Error>>>;
  link_market(
    args: { market: string | Address },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<null, Error>>>;
  is_committed(
    args: { agent: string | Address; hash: Uint8Array },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<boolean>>;
}

export class Client extends ContractClient {
  constructor(public readonly options: ContractClientOptions) {
    super(
      new Spec([
        "AAAABQAAAAAAAAAAAAAACENvbnN1bWVkAAAAAQAAAAhjb25zdW1lZAAAAAIAAAAAAAAABWFnZW50AAAAAAAAEwAAAAEAAAAAAAAABGhhc2gAAAPuAAAAIAAAAAAAAAAC",
        "AAAABQAAAAAAAAAAAAAACUNvbW1pdHRlZAAAAAAAAAEAAAAJY29tbWl0dGVkAAAAAAAAAwAAAAAAAAAFYWdlbnQAAAAAAAATAAAAAQAAAAAAAAAEaGFzaAAAA+4AAAAgAAAAAAAAAAAAAAAEdGV4dAAAABAAAAAAAAAAAg==",
        "AAAAAAAAAAAAAAAGY29tbWl0AAAAAAACAAAAAAAAAAVhZ2VudAAAAAAAABMAAAAAAAAABHRleHQAAAAQAAAAAQAAA+kAAAPuAAAAIAAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAAAAAAAHY29uc3VtZQAAAAACAAAAAAAAAAVhZ2VudAAAAAAAABMAAAAAAAAABGhhc2gAAAPuAAAAIAAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=",
        "AAAAAAAAAAAAAAALbGlua19tYXJrZXQAAAAAAQAAAAAAAAAGbWFya2V0AAAAAAATAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAMaXNfY29tbWl0dGVkAAAAAgAAAAAAAAAFYWdlbnQAAAAAAAATAAAAAAAAAARoYXNoAAAD7gAAACAAAAABAAAAAQ==",
        "AAAAAAAAAAAAAAANX19jb25zdHJ1Y3RvcgAAAAAAAAEAAAAAAAAABWFkbWluAAAAAAAAEwAAAAA=",
        "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAAHAAAAAAAAAAPRWFybHlXaXRoZHJhd2FsAAAAAAEAAAAAAAAAFEluc3VmZmljaWVudFZvdWNoZXJzAAAAAgAAAAAAAAAOQ292ZXJhZ2VUb29Mb3cAAAAAAAMAAAAAAAAAClN0YWxlUHJpY2UAAAAAAAQAAAAAAAAADlByaWNlRGV2aWF0aW9uAAAAAAAFAAAAAAAAAA5DaXJjdWl0QnJlYWtlcgAAAAAABgAAAAAAAAAPTWFuZGF0ZUV4Y2VlZGVkAAAAAAcAAAAAAAAADk1hbmRhdGVSZXZva2VkAAAAAAAIAAAAAAAAAA1CZXR0aW5nQ2xvc2VkAAAAAAAACQAAAAAAAAARQXNzZXROb3RJbk1hbmRhdGUAAAAAAAAKAAAAAAAAABBNaXNzaW5nUmF0aW9uYWxlAAAACwAAAAAAAAAPQWdlbnROb3RBbGxvd2VkAAAAAAwAAAAAAAAAE01hcmtldE5vdFJlc29sdmFibGUAAAAADQAAAAAAAAAMVW5hdXRob3JpemVkAAAAZAAAAAAAAAANSW52YWxpZEFtb3VudAAAAAAAAGUAAAAAAAAACE5vdEZvdW5kAAAAZgAAAAAAAAALSW52YWxpZFRlcm0AAAAAZwAAAAAAAAAKTm90TWF0dXJlZAAAAAAAaAAAAAAAAAAGUGF1c2VkAAAAAABpAAAAAAAAAAdOb1ByaWNlAAAAAGoAAAAAAAAACFRvb0Vhcmx5AAAAawAAAAAAAAAOTm90aGluZ1RvQ2xhaW0AAAAAAGwAAAAAAAAAElRyYW5zZmVyUmVzdHJpY3RlZAAAAAAAbQAAAAAAAAAORmF1Y2V0Q29vbGRvd24AAAAAAG4AAAAAAAAADkludmFsaWRNYW5kYXRlAAAAAABvAAAAAAAAAAlOb3RMaW5rZWQAAAAAAABwAAAAAAAAAA1BbHJlYWR5Q2xvc2VkAAAAAAAAcQAAAAAAAAAQSW52YWxpZFJhdGlvbmFsZQAAAHI=",
      ]),
      options,
    );
  }

  static deploy<T = Client>(
    args: { admin: string | Address },
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & { salt?: Uint8Array; address?: string } & (
        | { wasmHash: Uint8Array | string; format?: "hex" | "base64"; externalRef?: never }
        | { externalRef: ExternalExecutableRef; wasmHash?: never; format?: never }
      ),
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(args, options);
  }
  public readonly fromJson = {
    commit: this.txFromJson<Result<Uint8Array, Error>>,
    consume: this.txFromJson<Result<null, Error>>,
    link_market: this.txFromJson<Result<null, Error>>,
    is_committed: this.txFromJson<boolean>,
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
   * Build a topics filter row for the "Consumed" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  consumedEventFilter(topicValues?: { agent?: string | Address }): string[] {
    return this.spec.eventTopicFilter("Consumed", topicValues);
  }
  /**
   * Build a topics filter row for the "Committed" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  committedEventFilter(topicValues?: { agent?: string | Address }): string[] {
    return this.spec.eventTopicFilter("Committed", topicValues);
  }
}
