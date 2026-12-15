export type HealthStatus = "up" | "down";

export interface HealthCheckResult {
  readonly name: string;
  readonly status: HealthStatus;
  readonly latencyMs: number;
}

export interface HealthReport {
  readonly status: HealthStatus;
  readonly checks: readonly HealthCheckResult[];
  readonly checkedAt: string;
}

export const aggregateStatus = (checks: readonly HealthCheckResult[]): HealthStatus =>
  checks.every((check) => check.status === "up") ? "up" : "down";
