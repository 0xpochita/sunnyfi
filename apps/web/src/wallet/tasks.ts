import type { MandateDraft, Side as DomainSide } from "@sunnyfi/core";
import { Side, TESTNET, toChainMandate, toUnits } from "@sunnyfi/sdk";
import type { Sunnyfi } from "@sunnyfi/sdk";

type Task = (sunny: Sunnyfi, address: string) => Promise<{ readonly hash: string }>;

const AUTOPILOT = TESTNET.accounts.autopilot;
const FAUCET_USDC = 1_000;

export const depositTask =
  (amount: number, termDays: number): Task =>
  async (sunny, address) => {
    const units = toUnits(amount);
    if ((await sunny.usdcBalance(address)) < units) await sunny.faucet();
    return sunny.deposit(units, termDays);
  };

export const faucetTask = (): Task => (sunny) => sunny.faucet();

export const predictTask =
  (marketId: string, side: DomainSide, vouchers: number): Task =>
  (sunny) =>
    sunny.predict(BigInt(marketId), side === "yes" ? Side.Yes : Side.No, toUnits(vouchers));

export const approveMandateTask =
  (draft: MandateDraft): Task =>
  (sunny) =>
    sunny.setMandate(AUTOPILOT, toChainMandate(draft, Math.floor(Date.now() / 1000)));

export const revokeMandateTask = (): Task => (sunny) => sunny.revokeMandate(AUTOPILOT);

export const withdrawTask =
  (positionId: string): Task =>
  (sunny) =>
    sunny.withdraw(BigInt(positionId));

export const redeemTask =
  (vouchers: number): Task =>
  (sunny) =>
    sunny.redeem(toUnits(vouchers));

export const MAX_FAUCET_STAKE = FAUCET_USDC;
