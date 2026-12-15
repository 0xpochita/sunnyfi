import "server-only";
import { compileStrategy } from "@sunnyfi/agents";
import { createCheckHealth } from "@sunnyfi/core";
import type { MandateDraft } from "@sunnyfi/core";
import { createMemoryProbe } from "@/infrastructure/health/memory-probe";
import { CHAIN_TAG } from "@/infrastructure/stellar/chain";
import { createStellarArenaRepository } from "@/infrastructure/stellar/stellar-arena-repository";
import { systemClock } from "@/infrastructure/system/system-clock";

const HEAP_LIMIT_BYTES = 1024 * 1024 * 1024;
const AGENT_MODEL = process.env.AI_GATEWAY_API_KEY
  ? (process.env.SUNNYFI_AGENT_MODEL ?? "anthropic/claude-haiku-4.5")
  : undefined;

export const checkHealth = createCheckHealth({
  probes: [createMemoryProbe(HEAP_LIMIT_BYTES)],
  clock: systemClock,
});

export const arena = createStellarArenaRepository();

export const chainTag = CHAIN_TAG;

export const compileMandate = (text: string, voucherBalance: number): Promise<MandateDraft> =>
  compileStrategy(text, voucherBalance, AGENT_MODEL);
