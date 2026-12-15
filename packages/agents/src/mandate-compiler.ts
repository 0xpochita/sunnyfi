import { clampDraft, parseStrategy } from "@sunnyfi/core";
import type { MandateDraft } from "@sunnyfi/core";
import type { Mandate } from "@sunnyfi/sdk";
import { toUnits } from "@sunnyfi/sdk";
import { Output, generateText } from "ai";
import { z } from "zod";

const draftSchema = z.object({
  assets: z.array(z.enum(["XLM", "BTC", "EURC"])).min(1),
  maxPerMarket: z.number().positive().max(100),
  maxPerDay: z.number().positive().max(500),
  maxOpenMarkets: z.number().int().min(1).max(20),
  minMinutesToExpiry: z.number().int().min(0).max(1_440),
  validDays: z.number().int().min(1).max(365),
});

const SYSTEM =
  "Turn a saver's plain English strategy into strict limits for their prediction agent. Units are Sun Vouchers (SV). Only XLM, BTC and EURC exist. When the text is silent, pick conservative values: 1 SV per arena, 3 SV per day, 3 open arenas, 10 minutes before expiry, 30 days.";

export const compileStrategy = async (
  text: string,
  voucherBalance: number,
  model: string | undefined,
): Promise<MandateDraft> => {
  const fallback = parseStrategy(text);
  if (!model) return clampDraft(fallback, voucherBalance);
  const drafted = await generateText({
    model,
    system: SYSTEM,
    prompt: text,
    output: Output.object({ schema: draftSchema }),
  })
    .then(({ output }) => output)
    .catch(() => fallback);
  return clampDraft(drafted, voucherBalance);
};

export const toChainMandate = (draft: MandateDraft, nowSeconds: number): Mandate => ({
  assets: [...draft.assets],
  max_per_market: toUnits(draft.maxPerMarket),
  max_per_day: toUnits(draft.maxPerDay),
  max_open_markets: draft.maxOpenMarkets,
  min_seconds_to_expiry: BigInt(draft.minMinutesToExpiry * 60),
  expires_at: BigInt(nowSeconds + draft.validDays * 86_400),
});
