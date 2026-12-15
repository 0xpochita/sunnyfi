import type { Clock } from "@sunnyfi/core";

export const systemClock: Clock = { now: () => new Date() };
