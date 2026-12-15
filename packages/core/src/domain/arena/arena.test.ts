import { describe, expect, it } from "vitest";
import { coverageRatio, estimatePayout, poolShare, predictionPnl, scoreAgent } from "./arena";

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
      supplyApy: 0.05,
      updatedAt: "2026-12-15T00:00:00.000Z",
    });

    expect(ratio).toBeCloseTo(1.2);
  });
});

describe("scoreAgent", () => {
  const market = {
    id: "1",
    status: "resolved" as const,
    outcome: "yes" as const,
    yesPool: 4,
    noPool: 2,
  };

  it("pays winners a share of the losing pool after the fee", () => {
    expect(predictionPnl({ side: "yes", vouchers: 2 }, market)).toBeCloseTo(0.98);
    expect(predictionPnl({ side: "no", vouchers: 2 }, market)).toBe(-2);
  });

  it("ranks win rate and pnl across settled arenas only", () => {
    const score = scoreAgent(
      [
        { marketId: "1", side: "yes", vouchers: 2 },
        { marketId: "1", side: "no", vouchers: 1 },
        { marketId: "2", side: "yes", vouchers: 1 },
      ],
      [market, { ...market, id: "2", status: "open", outcome: undefined }],
    );
    expect(score.predictions).toBe(3);
    expect(score.winRate).toBe(0.5);
    expect(score.pnl).toBeCloseTo(-0.02);
  });
});
