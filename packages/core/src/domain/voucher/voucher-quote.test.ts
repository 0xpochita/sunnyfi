import { describe, expect, it } from "vitest";
import { quoteVouchers } from "./voucher-quote";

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
