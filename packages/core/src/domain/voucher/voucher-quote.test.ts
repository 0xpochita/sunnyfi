import { describe, expect, it } from "vitest";
import { projectVoucherOutcome, quoteVouchers } from "./voucher-quote";

describe("quoteVouchers", () => {
  it("advances expected yield minus the safety buffer", () => {
    const quote = quoteVouchers({ principal: 1000, apy: 0.05, termDays: 90 });

    expect(quote.expectedYield).toBeCloseTo(12.33, 2);
    expect(quote.vouchers).toBeCloseTo(9.86, 2);
  });

  it("returns zero for invalid input", () => {
    expect(quoteVouchers({ principal: 0, apy: 0.05, termDays: 90 }).vouchers).toBe(0);
    expect(quoteVouchers({ principal: Number.NaN, apy: 0.05, termDays: 90 }).vouchers).toBe(0);
    expect(quoteVouchers({ principal: -5, apy: 0.05, termDays: 90 }).vouchers).toBe(0);
  });
});

describe("projectVoucherOutcome", () => {
  it("scales vouchers by win rate and payout multiple", () => {
    expect(projectVoucherOutcome({ vouchers: 10, winRate: 0.6, payoutMultiple: 1.7 })).toBeCloseTo(
      10.2,
    );
  });

  it("returns zero when every prediction misses", () => {
    expect(projectVoucherOutcome({ vouchers: 10, winRate: 0, payoutMultiple: 1.7 })).toBe(0);
  });

  it("clamps win rate above one", () => {
    expect(projectVoucherOutcome({ vouchers: 10, winRate: 1.5, payoutMultiple: 2 })).toBe(20);
  });
});
