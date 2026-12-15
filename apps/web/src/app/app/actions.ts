"use server";

import type { MandateDraft } from "@sunnyfi/core";
import { updateTag } from "next/cache";
import { chainTag, compileMandate } from "@/composition/container";

const MAX_STRATEGY_LENGTH = 600;

export async function refreshChain(): Promise<void> {
  updateTag(chainTag);
}

export async function compileMandateAction(
  text: string,
  voucherBalance: number,
): Promise<MandateDraft> {
  const strategy = String(text).slice(0, MAX_STRATEGY_LENGTH).trim();
  const balance = Number.isFinite(voucherBalance) && voucherBalance > 0 ? voucherBalance : 0;
  return compileMandate(strategy, balance);
}
