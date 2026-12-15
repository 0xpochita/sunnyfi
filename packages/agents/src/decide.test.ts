import { describe, expect, it } from "vitest";
import { proposeStrike } from "./creator";
import { heuristicDecision } from "./decide";

const view = {
  asset: "XLM",
  strike: 0.12,
  price: 0.121,
  priceHourAgo: 0.12,
  minutesLeft: 30,
  yesPool: 0,
  noPool: 0,
};

describe("heuristicDecision", () => {
  it("picks yes when price and momentum sit above the strike", () => {
    const decision = heuristicDecision(view);
    expect(decision.side).toBe("yes");
    expect(decision.reasoning).toContain("picks YES");
  });

  it("picks no when the price is below and falling", () => {
    expect(heuristicDecision({ ...view, price: 0.118, priceHourAgo: 0.121 }).side).toBe("no");
  });

  it("skips when there is no edge", () => {
    expect(heuristicDecision({ ...view, price: 0.12, priceHourAgo: 0.12 }).side).toBe("skip");
  });
});

describe("proposeStrike", () => {
  it("rounds to the asset tick near the price", () => {
    expect(proposeStrike("BTC", 44_710, () => 0.5)).toBe(44_700);
    expect(proposeStrike("XLM", 0.11843, () => 0.5)).toBeCloseTo(0.1185, 6);
  });
});
