// @ts-nocheck
import type {Address} from '@stellar/stellar-sdk';

    /**
 * Event: PriceSet
 */
export interface PriceSetEvent {
  name: "PriceSet";
  data: {
    asset: Asset;
    price?: bigint;
    timestamp?: bigint;
  };
}

/**
 * Union: Asset
 */
 export type Asset =
  { tag: "Stellar"; values: readonly [string] } |
  { tag: "Other"; values: readonly [string] };

/**
 * Struct: PriceData
 */
export interface PriceData {
  price: bigint;
  timestamp: bigint;
}
    export type ContractEvent = PriceSetEvent;
    