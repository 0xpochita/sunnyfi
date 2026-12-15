import { describe, expect, it } from "vitest";
import { contractErrorFrom } from "./errors";
import { fromUnits, toPriceUnits, toUnits } from "./units";

describe("units", () => {
  it("scales token and price amounts", () => {
    expect(toUnits("9.8630136")).toBe(98_630_136n);
    expect(toUnits(1000)).toBe(10_000_000_000n);
    expect(fromUnits(98_630_136n)).toBeCloseTo(9.8630136);
    expect(toPriceUnits("0.121")).toBe(12_100_000_000_000n);
  });

  it("maps simulation errors to contract errors", () => {
    expect(contractErrorFrom("HostError: Error(Contract, #13)")?.key).toBe("MarketNotResolvable");
    expect(contractErrorFrom("HostError: Error(Budget, ExceededLimit)")).toBeUndefined();
  });
});
