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
  redeem(
    args: { from: string | Address; vouchers: bigint },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<bigint, Error>>>;
  balance(options?: MethodOptions): Promise<AssembledTransaction<bigint>>;
}

export class Client extends ContractClient {
  constructor(public readonly options: ContractClientOptions) {
    super(
      new Spec([
        "AAAABQAAAAAAAAAAAAAACFJlZGVlbWVkAAAAAQAAAAhyZWRlZW1lZAAAAAMAAAAAAAAABW93bmVyAAAAAAAAEwAAAAEAAAAAAAAACHZvdWNoZXJzAAAACwAAAAAAAAAAAAAABnBheW91dAAAAAAACwAAAAAAAAAC",
        "AAAAAAAAAAAAAAAGcmVkZWVtAAAAAAACAAAAAAAAAARmcm9tAAAAEwAAAAAAAAAIdm91Y2hlcnMAAAALAAAAAQAAA+kAAAALAAAH0AAAAAVFcnJvcgAAAA==",
        "AAAAAAAAAAAAAAAHYmFsYW5jZQAAAAAAAAAAAQAAAAs=",
        "AAAAAAAAAAAAAAANX19jb25zdHJ1Y3RvcgAAAAAAAAMAAAAAAAAABHVzZGMAAAATAAAAAAAAAAd2b3VjaGVyAAAAABMAAAAAAAAABXZhdWx0AAAAAAAAEwAAAAA=",
        "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAAHAAAAAAAAAAPRWFybHlXaXRoZHJhd2FsAAAAAAEAAAAAAAAAFEluc3VmZmljaWVudFZvdWNoZXJzAAAAAgAAAAAAAAAOQ292ZXJhZ2VUb29Mb3cAAAAAAAMAAAAAAAAAClN0YWxlUHJpY2UAAAAAAAQAAAAAAAAADlByaWNlRGV2aWF0aW9uAAAAAAAFAAAAAAAAAA5DaXJjdWl0QnJlYWtlcgAAAAAABgAAAAAAAAAPTWFuZGF0ZUV4Y2VlZGVkAAAAAAcAAAAAAAAADk1hbmRhdGVSZXZva2VkAAAAAAAIAAAAAAAAAA1CZXR0aW5nQ2xvc2VkAAAAAAAACQAAAAAAAAARQXNzZXROb3RJbk1hbmRhdGUAAAAAAAAKAAAAAAAAABBNaXNzaW5nUmF0aW9uYWxlAAAACwAAAAAAAAAPQWdlbnROb3RBbGxvd2VkAAAAAAwAAAAAAAAAE01hcmtldE5vdFJlc29sdmFibGUAAAAADQAAAAAAAAAMVW5hdXRob3JpemVkAAAAZAAAAAAAAAANSW52YWxpZEFtb3VudAAAAAAAAGUAAAAAAAAACE5vdEZvdW5kAAAAZgAAAAAAAAALSW52YWxpZFRlcm0AAAAAZwAAAAAAAAAKTm90TWF0dXJlZAAAAAAAaAAAAAAAAAAGUGF1c2VkAAAAAABpAAAAAAAAAAdOb1ByaWNlAAAAAGoAAAAAAAAACFRvb0Vhcmx5AAAAawAAAAAAAAAOTm90aGluZ1RvQ2xhaW0AAAAAAGwAAAAAAAAAElRyYW5zZmVyUmVzdHJpY3RlZAAAAAAAbQAAAAAAAAAORmF1Y2V0Q29vbGRvd24AAAAAAG4AAAAAAAAADkludmFsaWRNYW5kYXRlAAAAAABvAAAAAAAAAAlOb3RMaW5rZWQAAAAAAABwAAAAAAAAAA1BbHJlYWR5Q2xvc2VkAAAAAAAAcQAAAAAAAAAQSW52YWxpZFJhdGlvbmFsZQAAAHI=",
      ]),
      options,
    );
  }

  static deploy<T = Client>(
    args: { usdc: string | Address; voucher: string | Address; vault: string | Address },
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & { salt?: Uint8Array; address?: string } & (
        | { wasmHash: Uint8Array | string; format?: "hex" | "base64"; externalRef?: never }
        | { externalRef: ExternalExecutableRef; wasmHash?: never; format?: never }
      ),
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(args, options);
  }
  public readonly fromJson = {
    redeem: this.txFromJson<Result<bigint, Error>>,
    balance: this.txFromJson<bigint>,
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
   * Build a topics filter row for the "Redeemed" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  redeemedEventFilter(topicValues?: { owner?: string | Address }): string[] {
    return this.spec.eventTopicFilter("Redeemed", topicValues);
  }
}
