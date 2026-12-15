import { describe, expect, it } from "vitest";
import { DEFAULT_DRAFT, clampDraft, describeDraft, parseStrategy } from "./strategy";

describe("parseStrategy", () => {
  it("reads the PRD example strategy", () => {
    const draft = parseStrategy("Only XLM and BTC, max 2 per market, max 5 per day.");
    expect(draft.assets).toEqual(["XLM", "BTC"]);
    expect(draft.maxPerMarket).toBe(2);
    expect(draft.maxPerDay).toBe(5);
  });

  it("understands names, open arenas and expiry buffers", () => {
    const draft = parseStrategy(
      "Bitcoin only, 1 voucher each arena, 2 open arenas at once, stop 30 minutes before expiry",
    );
    expect(draft.assets).toEqual(["BTC"]);
    expect(draft.maxPerMarket).toBe(1);
    expect(draft.maxOpenMarkets).toBe(2);
    expect(draft.minMinutesToExpiry).toBe(30);
  });

  it("falls back to safe defaults", () => {
    expect(parseStrategy("be careful")).toEqual(DEFAULT_DRAFT);
  });

  it("clamps to the voucher balance and explains itself", () => {
    const draft = clampDraft(parseStrategy("max 4 per market, 8 per day"), 3);
    expect(draft.maxPerDay).toBe(3);
    expect(draft.maxPerMarket).toBe(3);
    expect(describeDraft(draft)).toContain("At most 3 SV per arena and 3 SV per day.");
  });
});
