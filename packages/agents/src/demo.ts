import {
  CONTRACT_ERRORS,
  Side,
  SunnyfiError,
  createBurnerSecret,
  createSunnyfi,
  fromUnits,
  fundWithFriendbot,
  keypairSigner,
  toUnits,
} from "@sunnyfi/sdk";
import { parseStrategy } from "@sunnyfi/core";
import { toChainMandate } from "./mandate-compiler";
import { agentClient, nowSeconds, say } from "./runtime";

const step = (label: string, detail: string) => say("demo", `${label.padEnd(22)} ${detail}`);

const expectRejection = async (label: string, action: () => Promise<unknown>) => {
  try {
    await action();
    step(label, "unexpectedly succeeded");
  } catch (error) {
    if (!(error instanceof SunnyfiError)) throw error;
    step(
      label,
      `rejected with ${error.key} (#${error.code}): ${CONTRACT_ERRORS[error.code].message}`,
    );
  }
};

const saverSecret = createBurnerSecret();
const saverSigner = keypairSigner(saverSecret);
await fundWithFriendbot(saverSigner.publicKey);
const saver = createSunnyfi({ signer: saverSigner });
const autopilot = agentClient("SUNNYFI_AUTOPILOT_SECRET");
const creator = agentClient("SUNNYFI_CREATOR_SECRET");
const agent = autopilot.network.accounts.autopilot;

step("saver", saverSigner.publicKey);
step("test USDC", (await saver.faucet()).hash);
const deposit = await saver.deposit(toUnits(1_000), 90);
step("deposit 1000 · 90d", `position #${deposit.value} ${deposit.hash}`);
step("vouchers", `${fromUnits(await saver.voucherBalance(saverSigner.publicKey))} SV`);

const draft = parseStrategy("Only XLM and BTC, max 2 per market, max 5 per day.");
const mandate = await saver.setMandate(agent, toChainMandate(draft, nowSeconds()));
step("mandate approved", mandate.hash);

const markets = (await saver.getMarkets()).filter(
  (market) => market.status.tag === "Open" && market.asset === "XLM",
);
const market = markets.at(-1);
if (!market) throw new Error("No open XLM arena yet. Start the worker first.");

await expectRejection("strike +50%", () =>
  creator.propose("XLM", (market.strike * 3n) / 2n, BigInt(nowSeconds() + 3_600)),
);
await expectRejection("no rationale", () =>
  autopilot.bet(saverSigner.publicKey, market.id, Side.Yes, toUnits(1), Buffer.alloc(32, 7)),
);
const overLimit = await autopilot.commitRationale("Testing the mandate cap with a 3 SV pick.");
await expectRejection("over the mandate", () =>
  autopilot.bet(saverSigner.publicKey, market.id, Side.Yes, toUnits(3), overLimit.value),
);
await expectRejection("agent withdraws", () => autopilot.withdraw(deposit.value));
await expectRejection("early withdrawal", () => saver.withdraw(deposit.value));

const reason = await autopilot.commitRationale(
  `XLM arena #${market.id}: price sits near the strike, so Sunny takes a small 1 SV YES inside the mandate.`,
);
const placed = await autopilot.bet(
  saverSigner.publicKey,
  market.id,
  Side.Yes,
  toUnits(1),
  reason.value,
);
step("agent predicts 1 SV", placed.hash);
step("saver secret", `${saverSecret} (testnet only)`);
