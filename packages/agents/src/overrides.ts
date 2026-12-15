import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { nowSeconds } from "./runtime";
import type { Asset } from "./prices";

export type OracleMode = "stale" | "jump" | "deviate";

export interface Override {
  readonly mode: OracleMode;
  readonly until: number;
}

export type Overrides = Partial<Record<Asset, Override>>;

const FILE = join(dirname(fileURLToPath(import.meta.url)), "..", ".state", "oracle-overrides.json");

export const readOverrides = (): Overrides => {
  try {
    const all = JSON.parse(readFileSync(FILE, "utf8")) as Overrides;
    const now = nowSeconds();
    return Object.fromEntries(Object.entries(all).filter(([, entry]) => entry.until > now));
  } catch {
    return {};
  }
};

export const writeOverrides = (overrides: Overrides): void => {
  mkdirSync(dirname(FILE), { recursive: true });
  writeFileSync(FILE, JSON.stringify(overrides, null, 2));
};
