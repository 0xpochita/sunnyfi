import { createChainIndex, createEventReader, keypairSigner } from "@sunnyfi/sdk";
import { createAutopilot } from "./autopilot";
import { createMarketCreator } from "./creator";
import { createDecider } from "./decide";
import { createFeeder } from "./feeder";
import { createKeeper } from "./keeper";
import { createPriceSource } from "./prices";
import { agentClient, every, say, secret } from "./runtime";

const model = process.env.AI_GATEWAY_API_KEY
  ? (process.env.SUNNYFI_AGENT_MODEL ?? "anthropic/claude-sonnet-5")
  : undefined;
const reader = createEventReader();
const fromLedger = reader.network.deployedLedger;

const AGENTS = {
  feeder: () =>
    every(
      "feeder",
      60_000,
      createFeeder(agentClient("SUNNYFI_FEEDER_SECRET"), createPriceSource()),
    ),
  creator: () =>
    every("creator", 120_000, createMarketCreator(agentClient("SUNNYFI_CREATOR_SECRET"))),
  keeper: () =>
    every(
      "sun-guard",
      60_000,
      createKeeper(agentClient("SUNNYFI_KEEPER_SECRET"), createChainIndex(reader, fromLedger)),
    ),
  autopilot: () =>
    every(
      "autopilot",
      90_000,
      createAutopilot(
        agentClient("SUNNYFI_AUTOPILOT_SECRET"),
        createChainIndex(reader, fromLedger),
        keypairSigner(secret("SUNNYFI_AUTOPILOT_SECRET")).publicKey,
        createDecider(model),
      ),
    ),
} as const;

type AgentName = keyof typeof AGENTS;

const isAgentName = (name: string): name is AgentName => name in AGENTS;

const requested = process.argv.slice(2).filter(isAgentName);
const selected: readonly AgentName[] =
  requested.length > 0 ? requested : ["feeder", "creator", "keeper", "autopilot"];

say("worker", `starting ${selected.join(", ")} · decisions by ${model ?? "built-in heuristic"}`);
await Promise.all(selected.map((name) => AGENTS[name]()));
