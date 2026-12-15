import { describe, expect, it } from "vitest";
import { createCheckHealth } from "./check-health";
import type { Clock, HealthProbe } from "./ports";

const fixedClock: Clock = { now: () => new Date("2026-01-01T00:00:00.000Z") };

const probe = (name: string, check: HealthProbe["check"]): HealthProbe => ({ name, check });

describe("createCheckHealth", () => {
  it("reports up when every probe passes", async () => {
    const checkHealth = createCheckHealth({
      probes: [probe("a", async () => true), probe("b", async () => true)],
      clock: fixedClock,
    });

    const report = await checkHealth();

    expect(report.status).toBe("up");
    expect(report.checkedAt).toBe("2026-01-01T00:00:00.000Z");
    expect(report.checks.map((check) => check.status)).toEqual(["up", "up"]);
  });

  it("reports down when a probe fails or throws", async () => {
    const checkHealth = createCheckHealth({
      probes: [
        probe("ok", async () => true),
        probe("fail", async () => false),
        probe("boom", () => Promise.reject(new Error("unreachable"))),
      ],
      clock: fixedClock,
    });

    const report = await checkHealth();

    expect(report.status).toBe("down");
    expect(report.checks.map((check) => check.status)).toEqual(["up", "down", "down"]);
  });
});
