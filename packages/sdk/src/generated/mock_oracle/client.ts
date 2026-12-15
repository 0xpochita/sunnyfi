// @ts-nocheck
import type { Asset, PriceData, ContractEvent } from "./types";
import { Spec, Client as ContractClient } from "@stellar/stellar-sdk/contract";
import type {
  AssembledTransaction,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  ExternalExecutableRef,
} from "@stellar/stellar-sdk/contract";
import type { Address, xdr } from "@stellar/stellar-sdk";

export interface Client {
  base(options?: MethodOptions): Promise<AssembledTransaction<Asset>>;
  price(
    args: { asset: Asset; timestamp: bigint },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<PriceData | null>>;
  assets(options?: MethodOptions): Promise<AssembledTransaction<Array<Asset>>>;
  prices(
    args: { asset: Asset; records: number },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<Array<PriceData> | null>>;
  decimals(options?: MethodOptions): Promise<AssembledTransaction<number>>;
  lastprice(
    args: { asset: Asset },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<PriceData | null>>;
  set_price(
    args: { asset: Asset; price: bigint; timestamp: bigint },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<void>>;
  resolution(options?: MethodOptions): Promise<AssembledTransaction<number>>;
  set_prices(
    args: { assets: Array<string>; prices: Array<bigint>; timestamp: bigint },
    options?: MethodOptions,
  ): Promise<AssembledTransaction<void>>;
}

export class Client extends ContractClient {
  constructor(public readonly options: ContractClientOptions) {
    super(
      new Spec([
        "AAAABQAAAAAAAAAAAAAACFByaWNlU2V0AAAAAQAAAAlwcmljZV9zZXQAAAAAAAADAAAAAAAAAAVhc3NldAAAAAAAB9AAAAAFQXNzZXQAAAAAAAABAAAAAAAAAAVwcmljZQAAAAAAAAsAAAAAAAAAAAAAAAl0aW1lc3RhbXAAAAAAAAAGAAAAAAAAAAI=",
        "AAAAAAAAAAAAAAAEYmFzZQAAAAAAAAABAAAH0AAAAAVBc3NldAAAAA==",
        "AAAAAAAAAAAAAAAFcHJpY2UAAAAAAAACAAAAAAAAAAVhc3NldAAAAAAAB9AAAAAFQXNzZXQAAAAAAAAAAAAACXRpbWVzdGFtcAAAAAAAAAYAAAABAAAD6AAAB9AAAAAJUHJpY2VEYXRhAAAA",
        "AAAAAAAAAAAAAAAGYXNzZXRzAAAAAAAAAAAAAQAAA+oAAAfQAAAABUFzc2V0AAAA",
        "AAAAAAAAAAAAAAAGcHJpY2VzAAAAAAACAAAAAAAAAAVhc3NldAAAAAAAB9AAAAAFQXNzZXQAAAAAAAAAAAAAB3JlY29yZHMAAAAABAAAAAEAAAPoAAAD6gAAB9AAAAAJUHJpY2VEYXRhAAAA",
        "AAAAAAAAAAAAAAAIZGVjaW1hbHMAAAAAAAAAAQAAAAQ=",
        "AAAAAAAAAAAAAAAJbGFzdHByaWNlAAAAAAAAAQAAAAAAAAAFYXNzZXQAAAAAAAfQAAAABUFzc2V0AAAAAAAAAQAAA+gAAAfQAAAACVByaWNlRGF0YQAAAA==",
        "AAAAAAAAAAAAAAAJc2V0X3ByaWNlAAAAAAAAAwAAAAAAAAAFYXNzZXQAAAAAAAfQAAAABUFzc2V0AAAAAAAAAAAAAAVwcmljZQAAAAAAAAsAAAAAAAAACXRpbWVzdGFtcAAAAAAAAAYAAAAA",
        "AAAAAAAAAAAAAAAKcmVzb2x1dGlvbgAAAAAAAAAAAAEAAAAE",
        "AAAAAAAAAAAAAAAKc2V0X3ByaWNlcwAAAAAAAwAAAAAAAAAGYXNzZXRzAAAAAAPqAAAAEQAAAAAAAAAGcHJpY2VzAAAAAAPqAAAACwAAAAAAAAAJdGltZXN0YW1wAAAAAAAABgAAAAA=",
        "AAAAAAAAAAAAAAANX19jb25zdHJ1Y3RvcgAAAAAAAAQAAAAAAAAABWFkbWluAAAAAAAAEwAAAAAAAAAIZGVjaW1hbHMAAAAEAAAAAAAAAApyZXNvbHV0aW9uAAAAAAAEAAAAAAAAAAZhc3NldHMAAAAAA+oAAAARAAAAAA==",
        "AAAAAgAAAAAAAAAAAAAABUFzc2V0AAAAAAAAAgAAAAEAAAAAAAAAB1N0ZWxsYXIAAAAAAQAAABMAAAABAAAAAAAAAAVPdGhlcgAAAAAAAAEAAAAR",
        "AAAAAQAAAAAAAAAAAAAACVByaWNlRGF0YQAAAAAAAAIAAAAAAAAABXByaWNlAAAAAAAACwAAAAAAAAAJdGltZXN0YW1wAAAAAAAABg==",
      ]),
      options,
    );
  }

  static deploy<T = Client>(
    args: { admin: string | Address; decimals: number; resolution: number; assets: Array<string> },
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & { salt?: Uint8Array; address?: string } & (
        | { wasmHash: Uint8Array | string; format?: "hex" | "base64"; externalRef?: never }
        | { externalRef: ExternalExecutableRef; wasmHash?: never; format?: never }
      ),
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(args, options);
  }
  public readonly fromJson = {
    base: this.txFromJson<Asset>,
    price: this.txFromJson<PriceData | null>,
    assets: this.txFromJson<Array<Asset>>,
    prices: this.txFromJson<Array<PriceData> | null>,
    decimals: this.txFromJson<number>,
    lastprice: this.txFromJson<PriceData | null>,
    set_price: this.txFromJson<void>,
    resolution: this.txFromJson<number>,
    set_prices: this.txFromJson<void>,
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
   * Build a topics filter row for the "PriceSet" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  priceSetEventFilter(topicValues?: { asset?: Asset }): string[] {
    return this.spec.eventTopicFilter("PriceSet", topicValues);
  }
}
