import "server-only";
import { createChainIndex, createEventReader, createSunnyfi } from "@sunnyfi/sdk";

export const sunnyfi = createSunnyfi();
export const chainIndex = createChainIndex(createEventReader(), sunnyfi.network.deployedLedger);
export const AUTOPILOT = sunnyfi.network.accounts.autopilot;
export const CHAIN_TAG = "chain";
