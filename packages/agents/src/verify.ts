import {
  Side,
  SunnyfiError,
  TESTNET,
  createChainIndex,
  createEventReader,
  createSunnyfi,
  explorerTxUrl,
  fromPriceUnits,
  fromUnits,
  toUnits,
} from "@sunnyfi/sdk";
import type { Signer } from "@sunnyfi/sdk";
import { nowSeconds, say } from "./runtime";

const watchOnly = (publicKey: string): Signer => ({
  publicKey,
  signTransaction: async () => {
    throw new Error("verify never signs");
  },
});

const asAgent = createSunnyfi({ signer: watchOnly(TESTNET.accounts.autopilot) });
const asCreator = createSunnyfi({ signer: watchOnly(TESTNET.accounts.creator) });
const reader = createEventReader();
const index = createChainIndex(reader, TESTNET.deployedLedger);

const expectRejection = async (
  label: string,
  expected: string,
  attempt: () => Promise<unknown>,
) => {
  try {
    await attempt();
    say("verify", `${label}: NOT rejected (expected ${expected})`);
    return false;
  } catch (error) {
    const key = error instanceof SunnyfiError ? `${error.key} (#${error.code})` : String(error);
    const ok = error instanceof SunnyfiError && error.key === expected;
    say("verify", `${label}: ${ok ? "rejected" : "unexpected"} ${key}`);
    return ok;
  }
};

const solvency = await asAgent.getSolvency();
say(
  "verify",
  `solvency: principal ${fromUnits(solvency.principal)} USDC, reserve ${fromUnits(solvency.reserve)} USDC, outstanding ${fromUnits(solvency.outstanding)} SV, coverage ${Number(solvency.coverage_bps) / 100}%`,
);

const markets = await asAgent.getMarkets();
const open = markets.filter((market) => market.status.tag === "Open");
say("verify", `arenas: ${markets.length} total, ${open.length} open`);

await index.sync();
const events = index.events();
const counts = new Map<string, number>();
for (const { event } of events) counts.set(event.name, (counts.get(event.name) ?? 0) + 1);
say("verify", `events: ${[...counts].map(([name, count]) => `${name} ${count}`).join(", ")}`);
for (const name of ["Deposited", "MandateSet", "Committed", "Predicted", "Settled", "Claimed"]) {
  const found = [...events].reverse().find(({ event }) => event.name === name);
  if (found) say("verify", `latest ${name}: ${explorerTxUrl(found.txHash)}`);
}

const ownerOf = events.flatMap(({ event }) =>
  event.name === "MandateSet" && event.data.agent === TESTNET.accounts.autopilot
    ? [event.data.owner]
    : [],
);
const owner = ownerOf.at(-1);
const positionId = events.flatMap(({ event }) =>
  event.name === "Deposited" && event.data.owner === owner ? [event.data.position_id ?? 0n] : [],
)[0];
const arena = open[0] ?? markets.at(-1);

const results = [
  arena
    ? await expectRejection("strike 50% away", "MarketNotResolvable", async () => {
        const price = await asCreator.getGuardedPrice(arena.asset, BigInt(nowSeconds()));
        say("verify", `guarded ${arena.asset} price ${fromPriceUnits(price.price)} USD`);
        return asCreator.propose(
          arena.asset,
          (price.price * 3n) / 2n,
          BigInt(nowSeconds() + 3_600),
        );
      })
    : false,
  arena && owner
    ? await expectRejection("agent predicts without reasoning", "MissingRationale", () =>
        asAgent.bet(owner, arena.id, Side.Yes, toUnits(1), Buffer.alloc(32, 9)),
      )
    : false,
  positionId === undefined
    ? false
    : await expectRejection("agent key withdraws principal", "AgentNotAllowed", () =>
        asAgent.withdraw(positionId),
      ),
];

say(
  "verify",
  `${results.filter(Boolean).length}/${results.length} rejection checks passed by simulation (nothing was signed or sent)`,
);
