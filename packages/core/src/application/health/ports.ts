export interface HealthProbe {
  readonly name: string;
  check(): Promise<boolean>;
}

export interface Clock {
  now(): Date;
}
