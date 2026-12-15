import { aggregateStatus } from "../../domain/health/health-report";
import type { HealthCheckResult, HealthReport } from "../../domain/health/health-report";
import type { Clock, HealthProbe } from "./ports";

export interface CheckHealthDeps {
  readonly probes: readonly HealthProbe[];
  readonly clock: Clock;
}

export type CheckHealth = () => Promise<HealthReport>;

const runProbe = async (probe: HealthProbe, clock: Clock): Promise<HealthCheckResult> => {
  const startedAt = clock.now().getTime();
  const healthy = await probe.check().catch(() => false);
  return {
    name: probe.name,
    status: healthy ? "up" : "down",
    latencyMs: clock.now().getTime() - startedAt,
  };
};

export const createCheckHealth =
  ({ probes, clock }: CheckHealthDeps): CheckHealth =>
  async () => {
    const checks = await Promise.all(probes.map((probe) => runProbe(probe, clock)));
    return { status: aggregateStatus(checks), checks, checkedAt: clock.now().toISOString() };
  };
