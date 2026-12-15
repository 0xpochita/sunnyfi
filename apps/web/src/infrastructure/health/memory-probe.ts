import type { HealthProbe } from "@sunnyfi/core";

export const createMemoryProbe = (heapLimitBytes: number): HealthProbe => ({
  name: "memory",
  check: async () => process.memoryUsage().heapUsed < heapLimitBytes,
});
