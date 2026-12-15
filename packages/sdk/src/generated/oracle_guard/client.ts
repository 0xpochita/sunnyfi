// @ts-nocheck
import type { GuardConfig, GuardedPrice, Error } from "./types";
import { Spec, Client as ContractClient } from "@stellar/stellar-sdk/contract";
import type {
  Result,
  AssembledTransaction,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  ExternalExecutableRef,
} from "@stellar/stellar-sdk/contract";
import type { Address } from "@stellar/stellar-sdk";

export interface Client {
  admin(options?: MethodOptions): Promise<AssembledTransaction<string>>;
  assets(options?: MethodOptions): Promise<AssembledTransaction<Array<string>>>;
  config(options?: MethodOptions): Promise<AssembledTransaction<GuardConfig>>;
  set_config(
    args: { config: GuardConfig },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<void>>;
  set_sources(
    args: { primary: string | Address; secondaries: Array<string | Address> },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<void>>;
  is_supported(
    args: { asset: string },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<boolean>>;
  get_guarded_price(
    args: { asset: string; ts: bigint },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Result<GuardedPrice, Error>>>;
}

export class Client extends ContractClient {
  constructor(public readonly options: ContractClientOptions) {
    super(
      new Spec([
        "AAAAAQAAAAAAAAAAAAAAC0d1YXJkQ29uZmlnAAAAAAQAAAAAAAAAC2JyZWFrZXJfYnBzAAAAAAsAAAAAAAAADmJyZWFrZXJfd2luZG93AAAAAAAGAAAAAAAAAAdtYXhfYWdlAAAAAAYAAAAAAAAAEW1heF9kZXZpYXRpb25fYnBzAAAAAAAACw==",
        "AAAAAAAAAAAAAAAFYWRtaW4AAAAAAAAAAAAAAQAAABM=",
        "AAAAAAAAAAAAAAAGYXNzZXRzAAAAAAAAAAAAAQAAA+oAAAAR",
        "AAAAAAAAAAAAAAAGY29uZmlnAAAAAAAAAAAAAQAAB9AAAAALR3VhcmRDb25maWcA",
        "AAAAAAAAAAAAAAAKc2V0X2NvbmZpZwAAAAAAAQAAAAAAAAAGY29uZmlnAAAAAAfQAAAAC0d1YXJkQ29uZmlnAAAAAAA=",
        "AAAAAAAAAAAAAAALc2V0X3NvdXJjZXMAAAAAAgAAAAAAAAAHcHJpbWFyeQAAAAATAAAAAAAAAAtzZWNvbmRhcmllcwAAAAPqAAAAEwAAAAA=",
        "AAAAAAAAAAAAAAAMaXNfc3VwcG9ydGVkAAAAAQAAAAAAAAAFYXNzZXQAAAAAAAARAAAAAQAAAAE=",
        "AAAAAAAAAAAAAAANX19jb25zdHJ1Y3RvcgAAAAAAAAUAAAAAAAAABWFkbWluAAAAAAAAEwAAAAAAAAAHcHJpbWFyeQAAAAATAAAAAAAAAAtzZWNvbmRhcmllcwAAAAPqAAAAEwAAAAAAAAAGY29uZmlnAAAAAAfQAAAAC0d1YXJkQ29uZmlnAAAAAAAAAAAGYXNzZXRzAAAAAAPqAAAAEQAAAAA=",
        "AAAAAAAAAAAAAAARZ2V0X2d1YXJkZWRfcHJpY2UAAAAAAAACAAAAAAAAAAVhc3NldAAAAAAAABEAAAAAAAAAAnRzAAAAAAAGAAAAAQAAA+kAAAfQAAAADEd1YXJkZWRQcmljZQAAB9AAAAAFRXJyb3IAAAA=",
        "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAAHAAAAAAAAAAPRWFybHlXaXRoZHJhd2FsAAAAAAEAAAAAAAAAFEluc3VmZmljaWVudFZvdWNoZXJzAAAAAgAAAAAAAAAOQ292ZXJhZ2VUb29Mb3cAAAAAAAMAAAAAAAAAClN0YWxlUHJpY2UAAAAAAAQAAAAAAAAADlByaWNlRGV2aWF0aW9uAAAAAAAFAAAAAAAAAA5DaXJjdWl0QnJlYWtlcgAAAAAABgAAAAAAAAAPTWFuZGF0ZUV4Y2VlZGVkAAAAAAcAAAAAAAAADk1hbmRhdGVSZXZva2VkAAAAAAAIAAAAAAAAAA1CZXR0aW5nQ2xvc2VkAAAAAAAACQAAAAAAAAARQXNzZXROb3RJbk1hbmRhdGUAAAAAAAAKAAAAAAAAABBNaXNzaW5nUmF0aW9uYWxlAAAACwAAAAAAAAAPQWdlbnROb3RBbGxvd2VkAAAAAAwAAAAAAAAAE01hcmtldE5vdFJlc29sdmFibGUAAAAADQAAAAAAAAAMVW5hdXRob3JpemVkAAAAZAAAAAAAAAANSW52YWxpZEFtb3VudAAAAAAAAGUAAAAAAAAACE5vdEZvdW5kAAAAZgAAAAAAAAALSW52YWxpZFRlcm0AAAAAZwAAAAAAAAAKTm90TWF0dXJlZAAAAAAAaAAAAAAAAAAGUGF1c2VkAAAAAABpAAAAAAAAAAdOb1ByaWNlAAAAAGoAAAAAAAAACFRvb0Vhcmx5AAAAawAAAAAAAAAOTm90aGluZ1RvQ2xhaW0AAAAAAGwAAAAAAAAAElRyYW5zZmVyUmVzdHJpY3RlZAAAAAAAbQAAAAAAAAAORmF1Y2V0Q29vbGRvd24AAAAAAG4AAAAAAAAADkludmFsaWRNYW5kYXRlAAAAAABvAAAAAAAAAAlOb3RMaW5rZWQAAAAAAABwAAAAAAAAAA1BbHJlYWR5Q2xvc2VkAAAAAAAAcQAAAAAAAAAQSW52YWxpZFJhdGlvbmFsZQAAAHI=",
        "AAAAAQAAAAAAAAAAAAAADEd1YXJkZWRQcmljZQAAAAIAAAAAAAAABXByaWNlAAAAAAAACwAAAAAAAAAJdGltZXN0YW1wAAAAAAAABg==",
      ]),
      options,
    );
  }

  static deploy<T = Client>(
    args: {
      admin: string | Address;
      primary: string | Address;
      secondaries: Array<string | Address>;
      config: GuardConfig;
      assets: Array<string>;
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
    admin: this.txFromJson<string>,
    assets: this.txFromJson<Array<string>>,
    config: this.txFromJson<GuardConfig>,
    set_config: this.txFromJson<void>,
    set_sources: this.txFromJson<void>,
    is_supported: this.txFromJson<boolean>,
    get_guarded_price: this.txFromJson<Result<GuardedPrice, Error>>,
  };

  /** @deprecated Use fromJson instead. */
  public readonly fromJSON = this.fromJson;
}
