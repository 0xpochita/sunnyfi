import { createChainIndex, createEventReader, keypairSigner } from "@sunnyfi/sdk";
import { createAutopilot } from "./autopilot";
import { createMarketCreator } from "./creator";
import { createDecider } from "./decide";
import { createFeeder } from "./feeder";
import { createKeeper } from "./keeper";
import { createPriceSource } from "./prices";
import { agentClient, describeError, every, say, secret } from "./runtime";

const model = process.env.AI_GATEWAY_API_KEY
  ? (process.env.SUNNYFI_AGENT_MODEL ?? "anthropic/claude-sonnet-5")
  : undefined;
const reader = createEventReader();
const fromLedger = reader.network.deployedLedger;

interface AgentSpec {
  readonly label: string;
  readonly intervalMs: number;
  readonly create: () => () => Promise<void>;
}

const AGENTS = {
  feeder: {
    label: "feeder",
    intervalMs: 60_000,
    create: () => createFeeder(agentClient("SUNNYFI_FEEDER_SECRET"), createPriceSource()),
  },
  creator: {
    label: "creator",
    intervalMs: 120_000,
    create: () => createMarketCreator(agentClient("SUNNYFI_CREATOR_SECRET")),
  },
  keeper: {
    label: "sun-guard",
    intervalMs: 60_000,
    create: () =>
      createKeeper(agentClient("SUNNYFI_KEEPER_SECRET"), createChainIndex(reader, fromLedger)),
  },
  autopilot: {
    label: "autopilot",
    intervalMs: 90_000,
    create: () =>
      createAutopilot(
        agentClient("SUNNYFI_AUTOPILOT_SECRET"),
        createChainIndex(reader, fromLedger),
        keypairSigner(secret("SUNNYFI_AUTOPILOT_SECRET")).publicKey,
        createDecider(model),
      ),
  },
} as const satisfies Record<string, AgentSpec>;

type AgentName = keyof typeof AGENTS;

const isAgentName = (name: string): name is AgentName => name in AGENTS;

const args = process.argv.slice(2);
const once = args.includes("--once");
const requested = args.filter(isAgentName);
const selected: readonly AgentName[] =
  requested.length > 0 ? requested : ["feeder", "creator", "keeper", "autopilot"];

say(
  "worker",
  `${once ? "single tick" : "starting"} ${selected.join(", ")} · decisions by ${model ?? "built-in heuristic"}`,
);

if (once) {
  for (const name of selected) {
    const spec = AGENTS[name];
    await spec
      .create()()
      .catch((error: unknown) => say(spec.label, `tick failed: ${describeError(error)}`));
  }
} else {
  await Promise.all(
    selected.map((name) => {
      const spec = AGENTS[name];
      return every(spec.label, spec.intervalMs, spec.create());
    }),
  );
}
