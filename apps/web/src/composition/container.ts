import "server-only";
import { createCheckHealth } from "@sunnyfi/core";
import { createMockArenaRepository } from "@/infrastructure/arena/mock-arena-repository";
import { createMemoryProbe } from "@/infrastructure/health/memory-probe";
import { systemClock } from "@/infrastructure/system/system-clock";

const HEAP_LIMIT_BYTES = 1024 * 1024 * 1024;

export const checkHealth = createCheckHealth({
  probes: [createMemoryProbe(HEAP_LIMIT_BYTES)],
  clock: systemClock,
});

export const arena = createMockArenaRepository();
