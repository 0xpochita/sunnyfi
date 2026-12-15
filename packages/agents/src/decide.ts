import { Output, generateText } from "ai";
import { z } from "zod";

export type Pick = "yes" | "no" | "skip";

export interface MarketView {
  readonly asset: string;
  readonly strike: number;
  readonly price: number;
  readonly priceHourAgo: number | undefined;
  readonly minutesLeft: number;
  readonly yesPool: number;
  readonly noPool: number;
}

export interface Decision {
  readonly side: Pick;
  readonly reasoning: string;
}

export type Decider = (view: MarketView) => Promise<Decision>;

const MIN_EDGE = 0.0005;

const percent = (value: number): string => `${value >= 0 ? "+" : ""}${(value * 100).toFixed(2)}%`;
const usd = (value: number): string => `$${value < 10 ? value.toFixed(4) : value.toFixed(2)}`;

export const heuristicDecision = (view: MarketView): Decision => {
  const gap = (view.price - view.strike) / view.strike;
  const momentum = view.priceHourAgo ? (view.price - view.priceHourAgo) / view.priceHourAgo : 0;
  const projected = gap + momentum * Math.min(view.minutesLeft / 60, 1) * 0.5;
  const context = `${view.asset} trades at ${usd(view.price)}, ${percent(gap)} versus the ${usd(view.strike)} strike, with ${view.minutesLeft} minutes left and a one hour move of ${percent(momentum)}.`;
  if (Math.abs(projected) < MIN_EDGE) {
    return { side: "skip", reasoning: `${context} Too close to call, so Sunny sits this one out.` };
  }
  const side: Pick = projected > 0 ? "yes" : "no";
  const view_ = side === "yes" ? "stay above" : "stay below";
  return {
    side,
    reasoning: `${context} Projected drift says it should ${view_} the strike, so Sunny picks ${side.toUpperCase()}.`,
  };
};

const decisionSchema = z.object({
  side: z.enum(["yes", "no", "skip"]),
  reasoning: z.string().min(20).max(600),
});

const llmDecision = async (model: string, view: MarketView): Promise<Decision> => {
  const { output } = await generateText({
    model,
    output: Output.object({ schema: decisionSchema }),
    system:
      "You are Sunny, a careful prediction agent. You only use the numbers given. Answer yes if the asset will settle above the strike at expiry, no if below, skip if the edge is unclear. Explain in two plain sentences with the key numbers. Never mention betting or gambling.",
    prompt: JSON.stringify(view),
  });
  return output;
};

export const createDecider = (model: string | undefined): Decider => {
  if (!model) return async (view) => heuristicDecision(view);
  return async (view) => llmDecision(model, view).catch(() => heuristicDecision(view));
};
