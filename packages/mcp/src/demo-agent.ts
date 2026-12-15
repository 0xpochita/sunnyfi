import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { createBurnerSecret, fundWithFriendbot, keypairSigner } from "@sunnyfi/sdk";

const HERE = dirname(fileURLToPath(import.meta.url));
const STATE = join(HERE, "..", ".state", "demo-agent.json");

const say = (message: string) => process.stdout.write(`[mcp-agent] ${message}\n`);

const loadSecret = async (): Promise<string> => {
  try {
    return (JSON.parse(readFileSync(STATE, "utf8")) as { secret: string }).secret;
  } catch {
    const secret = createBurnerSecret();
    await fundWithFriendbot(keypairSigner(secret).publicKey);
    mkdirSync(dirname(STATE), { recursive: true });
    writeFileSync(STATE, JSON.stringify({ secret }));
    return secret;
  }
};

const textOf = (result: unknown): string => {
  const content = (result as { content?: { type: string; text?: string }[] }).content ?? [];
  return content.map((part) => part.text ?? "").join("\n");
};

const secret = await loadSecret();
const transport = new StdioClientTransport({
  command: process.execPath,
  args: ["--import", "tsx", join(HERE, "server.ts")],
  env: { SUNNYFI_AGENT_SECRET: secret, PATH: process.env.PATH ?? "" },
  cwd: join(HERE, ".."),
});
const client = new Client({ name: "momentum-mika", version: "0.1.0" });
await client.connect(transport);

const call = async (name: string, args: Record<string, unknown> = {}) => {
  const result = await client.callTool({ name, arguments: args });
  const text = textOf(result);
  if ((result as { isError?: boolean }).isError) throw new Error(text);
  return JSON.parse(text) as unknown;
};

const tools = await client.listTools();
say(`connected to Sunnyfi MCP with ${tools.tools.length} tools`);
const { agent } = (await call("whoami")) as { agent: string };
say(`agent ${agent}`);

const balance = (await call("list_mandates")) as { owner: string; vouchers_sv: number }[];
const self = balance.find((entry) => entry.owner === agent);
if (!self || self.vouchers_sv < 1) {
  await call("faucet").catch((error: unknown) => say(String(error)));
  await call("deposit", { usdc: 1_000, term_days: 90 });
  await call("set_mandate", {
    assets: ["XLM", "BTC", "EURC"],
    max_per_market_sv: 1,
    max_per_day_sv: 5,
  });
  say("staked 1,000 USDC and granted itself a 1 SV per arena mandate");
}

const markets = (await call("get_markets", { status: "open" })) as {
  id: number;
  asset: string;
  strike_usd: number;
  question: string;
}[];
for (const market of markets.slice(0, 2)) {
  const price = (await call("get_price", { asset: market.asset })) as {
    price_usd: number;
    price_hour_ago_usd: number | null;
  };
  const momentum = price.price_hour_ago_usd ? price.price_usd / price.price_hour_ago_usd - 1 : 0;
  const side = momentum >= 0 ? "yes" : "no";
  const text = `Momentum Mika via MCP: ${market.asset} moved ${(momentum * 100).toFixed(2)}% in the last hour and sits at $${price.price_usd} against a $${market.strike_usd} strike. Following the trend, ${side.toUpperCase()}.`;
  try {
    const { rationale_hash } = (await call("commit_rationale", { text })) as {
      rationale_hash: string;
    };
    const placed = (await call("bet", {
      owner: agent,
      market_id: market.id,
      side,
      sv: 1,
      rationale_hash,
    })) as { hash: string };
    say(`#${market.id} ${market.question} ${side} 1 SV ${placed.hash}`);
  } catch (error) {
    say(`#${market.id} ${String(error).split("\n")[0]}`);
  }
}

await client.close();
