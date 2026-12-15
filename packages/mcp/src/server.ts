import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import {
  Side,
  SunnyfiError,
  createChainIndex,
  createEventReader,
  createSunnyfi,
  fromPriceUnits,
  fromUnits,
  keypairSigner,
  toChainMandate,
  toUnits,
} from "@sunnyfi/sdk";
import type { Market } from "@sunnyfi/sdk";
import { z } from "zod";

const secret = process.env.SUNNYFI_AGENT_SECRET;
if (!secret) {
  process.stderr.write("Set SUNNYFI_AGENT_SECRET to the agent's own testnet secret key.\n");
  process.exit(1);
}

const signer = keypairSigner(secret);
const sunny = createSunnyfi({ signer });
const index = createChainIndex(createEventReader(), sunny.network.deployedLedger);
const nowSeconds = () => Math.floor(Date.now() / 1000);

const reply = (value: unknown) => ({
  content: [
    {
      type: "text" as const,
      text: JSON.stringify(
        value,
        (_, item) => (typeof item === "bigint" ? item.toString() : item),
        2,
      ),
    },
  ],
});

const failure = (error: unknown) => ({
  isError: true,
  content: [
    {
      type: "text" as const,
      text:
        error instanceof SunnyfiError
          ? `Rejected by the contract: ${error.key} (#${error.code}). ${error.message}`
          : `Failed: ${error instanceof Error ? error.message.split("\n")[0] : String(error)}`,
    },
  ],
});

const guarded =
  <Args>(handler: (args: Args) => Promise<unknown>) =>
  async (args: Args) => {
    try {
      return reply(await handler(args));
    } catch (error) {
      return failure(error);
    }
  };

const describeMarket = (market: Market) => ({
  id: Number(market.id),
  question: `${market.asset} above $${fromPriceUnits(market.strike)} at expiry?`,
  asset: market.asset,
  strike_usd: fromPriceUnits(market.strike),
  expires_at: new Date(Number(market.expiry) * 1000).toISOString(),
  closes_at: new Date(Number(market.close_at) * 1000).toISOString(),
  status: market.status.tag,
  yes_pool_sv: fromUnits(market.yes_pool),
  no_pool_sv: fromUnits(market.no_pool),
});

const sideSchema = z.enum(["yes", "no"]);
const toSide = (side: z.infer<typeof sideSchema>) => (side === "yes" ? Side.Yes : Side.No);

const createServer = () => {
  const server = new McpServer({ name: "sunnyfi", version: "0.1.0" });

  server.registerTool(
    "whoami",
    {
      description: "The Stellar testnet address this agent signs with.",
      inputSchema: z.object({}),
    },
    guarded(async () => ({ agent: signer.publicKey, network: sunny.network.network })),
  );

  server.registerTool(
    "get_markets",
    {
      description: "List Sunnyfi price arenas. Open arenas accept predictions until closes_at.",
      inputSchema: z.object({ status: z.enum(["open", "all"]).default("open") }),
    },
    guarded(async ({ status }: { status: "open" | "all" }) => {
      const now = nowSeconds();
      const markets = await sunny.getMarkets();
      return markets
        .filter(
          (market) =>
            status === "all" || (market.status.tag === "Open" && now < Number(market.close_at)),
        )
        .map(describeMarket);
    }),
  );

  server.registerTool(
    "get_price",
    {
      description:
        "Guarded oracle price in USD for XLM, BTC or EURC, after staleness, deviation and circuit-breaker checks.",
      inputSchema: z.object({ asset: z.enum(["XLM", "BTC", "EURC"]) }),
    },
    guarded(async ({ asset }: { asset: string }) => {
      const now = nowSeconds();
      const [current, hourAgo] = await Promise.all([
        sunny.getGuardedPrice(asset, BigInt(now)),
        sunny.oraclePrice(asset, BigInt(now - 3_600)).catch(() => undefined),
      ]);
      return {
        asset,
        price_usd: fromPriceUnits(current.price),
        price_hour_ago_usd: hourAgo === undefined ? null : fromPriceUnits(hourAgo),
      };
    }),
  );

  server.registerTool(
    "get_solvency",
    {
      description: "Public reserve numbers: principal, reserve, outstanding vouchers, coverage.",
      inputSchema: z.object({}),
    },
    guarded(async () => sunny.getSolvency()),
  );

  server.registerTool(
    "list_mandates",
    {
      description:
        "Savers who granted this agent a mandate, with their limits and voucher balances.",
      inputSchema: z.object({}),
    },
    guarded(async () => {
      await index.sync();
      const owners = new Set(
        index
          .events()
          .flatMap(({ event }) =>
            event.name === "MandateSet" && event.data.agent === signer.publicKey
              ? [event.data.owner]
              : [],
          ),
      );
      return Promise.all(
        [...owners].map(async (owner) => ({
          owner,
          mandate: await sunny.getMandate(owner, signer.publicKey),
          vouchers_sv: fromUnits(await sunny.voucherBalance(owner)),
        })),
      );
    }),
  );

  server.registerTool(
    "faucet",
    {
      description: "Mint 1,000 test USDC to this agent (once per hour).",
      inputSchema: z.object({}),
    },
    guarded(async () => sunny.faucet()),
  );

  server.registerTool(
    "deposit",
    {
      description:
        "Stake test USDC for 30 or 90 testnet days and receive Sun Vouchers. Principal is never used for predictions.",
      inputSchema: z.object({
        usdc: z.number().positive().max(100_000),
        term_days: z.union([z.literal(30), z.literal(90)]),
      }),
    },
    guarded(async ({ usdc, term_days }: { usdc: number; term_days: number }) =>
      sunny.deposit(toUnits(usdc), term_days),
    ),
  );

  server.registerTool(
    "set_mandate",
    {
      description:
        "As a saver, grant an agent on-chain limits. The contract enforces every field on every prediction.",
      inputSchema: z.object({
        agent: z
          .string()
          .regex(/^G[A-Z2-7]{55}$/)
          .optional(),
        assets: z.array(z.enum(["XLM", "BTC", "EURC"])).min(1),
        max_per_market_sv: z.number().positive(),
        max_per_day_sv: z.number().positive(),
        max_open_markets: z.number().int().min(1).max(20).default(3),
        min_minutes_to_expiry: z.number().int().min(0).default(10),
        valid_days: z.number().int().min(1).max(365).default(30),
      }),
    },
    guarded(
      async (input: {
        agent?: string | undefined;
        assets: string[];
        max_per_market_sv: number;
        max_per_day_sv: number;
        max_open_markets: number;
        min_minutes_to_expiry: number;
        valid_days: number;
      }) =>
        sunny.setMandate(
          input.agent ?? signer.publicKey,
          toChainMandate(
            {
              assets: input.assets,
              maxPerMarket: input.max_per_market_sv,
              maxPerDay: input.max_per_day_sv,
              maxOpenMarkets: input.max_open_markets,
              minMinutesToExpiry: input.min_minutes_to_expiry,
              validDays: input.valid_days,
            },
            nowSeconds(),
          ),
        ),
    ),
  );

  server.registerTool(
    "commit_rationale",
    {
      description:
        "Publish your reasoning on-chain before predicting. Returns the hash that bet must reference.",
      inputSchema: z.object({ text: z.string().min(10).max(900) }),
    },
    guarded(async ({ text }: { text: string }) => {
      const receipt = await sunny.commitRationale(text);
      return { rationale_hash: receipt.value.toString("hex"), hash: receipt.hash };
    }),
  );

  server.registerTool(
    "bet",
    {
      description:
        "Predict for a saver inside their mandate, spending their Sun Vouchers. Needs a committed rationale hash from this agent.",
      inputSchema: z.object({
        owner: z.string().regex(/^G[A-Z2-7]{55}$/),
        market_id: z.number().int().positive(),
        side: sideSchema,
        sv: z.number().positive(),
        rationale_hash: z.string().regex(/^[0-9a-f]{64}$/),
      }),
    },
    guarded(
      async (input: {
        owner: string;
        market_id: number;
        side: "yes" | "no";
        sv: number;
        rationale_hash: string;
      }) =>
        sunny.bet(
          input.owner,
          BigInt(input.market_id),
          toSide(input.side),
          toUnits(input.sv),
          Buffer.from(input.rationale_hash, "hex"),
        ),
    ),
  );

  server.registerTool(
    "claim",
    {
      description:
        "Collect winnings or a refund from a settled arena. Anyone may claim for any owner.",
      inputSchema: z.object({
        market_id: z.number().int().positive(),
        owner: z.string().optional(),
      }),
    },
    guarded(async ({ market_id, owner }: { market_id: number; owner?: string | undefined }) =>
      sunny.claim(BigInt(market_id), owner),
    ),
  );

  server.registerTool(
    "resolve",
    {
      description: "Settle an expired arena from the guarded oracle price. Permissionless.",
      inputSchema: z.object({ market_id: z.number().int().positive() }),
    },
    guarded(async ({ market_id }: { market_id: number }) => sunny.resolve(BigInt(market_id))),
  );

  server.registerTool(
    "redeem",
    {
      description: "After a deposit matures, burn Sun Vouchers for USDC from realized yield.",
      inputSchema: z.object({ sv: z.number().positive() }),
    },
    guarded(async ({ sv }: { sv: number }) => sunny.redeem(toUnits(sv))),
  );

  return server;
};

serveStdio(createServer);
