import { rpc } from "@stellar/stellar-sdk";
import { Client as MandateClient } from "./generated/mandate";
import type { ContractEvent as MandateEvent } from "./generated/mandate";
import { Client as MarketClient } from "./generated/market";
import type { ContractEvent as MarketEvent } from "./generated/market";
import { Client as RationaleClient } from "./generated/rationale";
import type { ContractEvent as RationaleEvent } from "./generated/rationale";
import { Client as ReserveClient } from "./generated/reserve";
import type { ContractEvent as ReserveEvent } from "./generated/reserve";
import { Client as VaultClient } from "./generated/vault";
import type { ContractEvent as VaultEvent } from "./generated/vault";
import { TESTNET } from "./network";
import type { Deployment } from "./network";

export type ChainEvent = MarketEvent | VaultEvent | MandateEvent | RationaleEvent | ReserveEvent;

export interface SunnyfiEvent {
  readonly id: string;
  readonly ledger: number;
  readonly closedAt: string;
  readonly txHash: string;
  readonly event: ChainEvent;
}

export interface EventPage {
  readonly events: readonly SunnyfiEvent[];
  readonly cursor: string;
  readonly latestLedger: number;
}

export interface EventQuery {
  readonly startLedger?: number;
  readonly cursor?: string;
  readonly limit?: number;
}

type Parser = (topics: string[], data: string) => ChainEvent | undefined;

export const createEventReader = (network: Deployment = TESTNET) => {
  const server = new rpc.Server(network.rpcUrl);
  const ids = network.contracts;
  const options = { rpcUrl: network.rpcUrl, networkPassphrase: network.networkPassphrase };
  const clients = [
    new MarketClient({ ...options, contractId: ids.market }),
    new VaultClient({ ...options, contractId: ids.vault }),
    new MandateClient({ ...options, contractId: ids.mandate }),
    new RationaleClient({ ...options, contractId: ids.rationale }),
    new ReserveClient({ ...options, contractId: ids.reserve }),
  ];
  const parsers = new Map<string, Parser>(
    clients.map((client) => [
      client.options.contractId,
      (topics, data) => client.parseEvent(topics, data),
    ]),
  );
  const filters: rpc.Api.EventFilter[] = [{ type: "contract", contractIds: [...parsers.keys()] }];

  const toEvent = (raw: rpc.Api.EventResponse): SunnyfiEvent | undefined => {
    const contractId = raw.contractId?.contractId();
    const parse = contractId ? parsers.get(contractId) : undefined;
    const event = parse?.(
      raw.topic.map((topic) => topic.toXDR("base64")),
      raw.value.toXDR("base64"),
    );
    if (!event) return undefined;
    return {
      id: raw.id,
      ledger: raw.ledger,
      closedAt: raw.ledgerClosedAt,
      txHash: raw.txHash,
      event,
    };
  };

  return {
    network,
    latestLedger: async (): Promise<number> => (await server.getLatestLedger()).sequence,
    read: async ({ startLedger, cursor, limit = 200 }: EventQuery): Promise<EventPage> => {
      const window = cursor ? { cursor } : { startLedger: startLedger ?? 1 };
      const response = await server.getEvents({ filters, limit, ...window });
      const events = response.events.flatMap((raw) => toEvent(raw) ?? []);
      return { events, cursor: response.cursor, latestLedger: response.latestLedger };
    },
  };
};

export type EventReader = ReturnType<typeof createEventReader>;

export const RPC_RETENTION_LEDGERS = 110_000;

const ledgerOf = (cursor: string): number => Number(BigInt(cursor.split("-")[0] ?? "0") >> 32n);

export const createChainIndex = (reader: EventReader, fromLedger?: number, pageSize = 200) => {
  const events: SunnyfiEvent[] = [];
  const seen = new Set<string>();
  let cursor: string | undefined;

  const firstQuery = async (): Promise<EventQuery> => {
    const oldest = (await reader.latestLedger()) - RPC_RETENTION_LEDGERS;
    return { startLedger: Math.max(fromLedger ?? oldest, oldest, 1), limit: pageSize };
  };

  const sync = async (): Promise<readonly SunnyfiEvent[]> => {
    const fresh: SunnyfiEvent[] = [];
    for (;;) {
      const page = await reader.read(cursor ? { cursor, limit: pageSize } : await firstQuery());
      for (const event of page.events) {
        if (seen.has(event.id)) continue;
        seen.add(event.id);
        events.push(event);
        fresh.push(event);
      }
      cursor = page.cursor;
      const caughtUp = ledgerOf(page.cursor) >= page.latestLedger - 1;
      if (page.events.length < pageSize && caughtUp) return fresh;
    }
  };

  return { sync, events: (): readonly SunnyfiEvent[] => events };
};

export type ChainIndex = ReturnType<typeof createChainIndex>;
