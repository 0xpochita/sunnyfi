import { describe, expect, it } from "vitest";
import { coverageRatio, estimatePayout, poolShare } from "./arena";

const market = { yesPool: 60, noPool: 40 };

describe("poolShare", () => {
  it("splits the pool by side", () => {
    expect(poolShare(market, "yes")).toBeCloseTo(0.6);
    expect(poolShare(market, "no")).toBeCloseTo(0.4);
  });

  it("starts even when the pool is empty", () => {
    expect(poolShare({ yesPool: 0, noPool: 0 }, "yes")).toBe(0.5);
  });
});

describe("estimatePayout", () => {
  it("returns stake plus a pro-rata share of the losing pool after the fee", () => {
    expect(estimatePayout(market, "yes", 6)).toBeCloseTo(6 + 0.1 * 40 * 0.98);
  });

  it("pays nothing for empty stakes", () => {
    expect(estimatePayout(market, "no", 0)).toBe(0);
  });
});

describe("coverageRatio", () => {
  it("divides reserve plus projected yield by outstanding vouchers", () => {
    const ratio = coverageRatio({
      totalPrincipal: 1000,
      blendPosition: 1004,
      sunReserve: 4,
      projectedYield: 8,
      outstandingVouchers: 10,
      updatedAt: "2026-12-15T00:00:00.000Z",
    });

    expect(ratio).toBeCloseTo(1.2);
  });
});
