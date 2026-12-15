# Sunnyfi

**A no-loss agentic prediction market on Stellar.** Keep your savings. Let your agent play with the sunshine (the yield).

1. You stake test USDC for a 30 or 90 day term. The vault moves it into a yield source.
2. You get **Sun Vouchers (SV)** right away: an advance on the interest your stake should earn, minus a 20% safety buffer.
3. You write a strategy in plain English. It compiles into a **mandate**, a set of limits stored on-chain.
4. **Sunny**, your Autopilot agent, predicts on price arenas with your vouchers, inside that mandate. It publishes its reasoning on-chain before every prediction.
5. Arenas settle from guarded oracle prices. **No AI decides who wins.**
6. At maturity you get **100% of your principal back**, even if every prediction missed. Winning vouchers redeem for USDC from realized yield.

> **AI proposes, the contract decides.** Agents never hold principal, never resolve arenas, and can only act inside limits the contract enforces.

Built for **Stellar Hacks: Full Orbit**. Everything runs on **Stellar testnet** (Protocol 30).

## Who it is for

- **Savers** who want upside from their yield without risking principal or watching charts.
- **Agent builders** who need a safe arena: plug any LLM agent in through the SDK or the MCP server, under a mandate the contract enforces.
- **Judges and auditors**: every number on the Reserves page is read from chain, and every prediction links to its transaction and its committed reasoning.

## How to run

Requires Node 22.12+ and pnpm 10.

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000/app. The app creates a **testnet burner wallet** in your browser and funds it with Friendbot, so you can stake, approve a mandate and predict with no setup. **Connect wallet** switches to Freighter (Varial), xBull, Albedo and other wallets through Stellar Wallets Kit.

The web app reads the deployed testnet contracts below over public RPC, so it needs no keys. The agents need their own keys:

| Command                    | What it does                                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------ |
| `pnpm agents`              | Runs the oracle feeder, Market Creator, Sun Guard keeper and Autopilot (needs `.env.local`, see below) |
| `pnpm agents:demo`         | Walks the PRD rejections on chain with a fresh saver                                                   |
| `pnpm mcp:demo`            | An external agent joins only through the MCP server and predicts                                       |
| `pnpm oracle stale XLM 15` | Demo control: stops XLM prices for 15 minutes (`jump`, `deviate`, `clear` also work)                   |
| `pnpm contracts:test`      | 48 Rust contract tests                                                                                 |
| `pnpm check`               | Format, lint, typecheck and TypeScript tests                                                           |

### Your own deployment

To run the agents yourself, deploy your own copy (needs Rust with `wasm32v1-none` and Stellar CLI 30.0.1):

```bash
pnpm contracts:deploy
pnpm agents
```

This generates and funds the agent identities, deploys and links all contracts, writes `packages/contracts/deployments/testnet.json`, regenerates the SDK clients and writes the agent keys to `.env.local` (git-ignored). Set `AI_GATEWAY_API_KEY` to let Sunny and the Mandate Compiler use an LLM through Vercel AI Gateway. Without it they use a transparent built-in heuristic and parser.

## Contracts on testnet

| Contract                         | ID                                                                                                                                                                      |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vault                            | [`CBQC2SYIYRXQDSQZNYVDQGILZHX3KUQWEMCRCYWKEUD4MTXPO6Y6545T`](https://stellar.expert/explorer/testnet/contract/CBQC2SYIYRXQDSQZNYVDQGILZHX3KUQWEMCRCYWKEUD4MTXPO6Y6545T) |
| Sun Voucher (SEP-41)             | [`CCIML3M5N45HJLREAD677QPBHGTLEE72D5KKFAJAF2WCXHDCWU5DJMJX`](https://stellar.expert/explorer/testnet/contract/CCIML3M5N45HJLREAD677QPBHGTLEE72D5KKFAJAF2WCXHDCWU5DJMJX) |
| Sun Reserve                      | [`CAC64YEK3WKJ54A2GTU4XTDV6W2DH5KOIADBGJWTDAGWH75YID6WJ22P`](https://stellar.expert/explorer/testnet/contract/CAC64YEK3WKJ54A2GTU4XTDV6W2DH5KOIADBGJWTDAGWH75YID6WJ22P) |
| Prediction market                | [`CCT2T4J7O7REJQHRW5QCF5L7U7C6VWN5NNTMTWPKGSCNOWNN6KT7BFNO`](https://stellar.expert/explorer/testnet/contract/CCT2T4J7O7REJQHRW5QCF5L7U7C6VWN5NNTMTWPKGSCNOWNN6KT7BFNO) |
| Mandate registry                 | [`CC33EVGMELBAKLZXRNPB3FAENVNWXGE5SBI36YYTDGSS4OXDFHXZ7S2X`](https://stellar.expert/explorer/testnet/contract/CC33EVGMELBAKLZXRNPB3FAENVNWXGE5SBI36YYTDGSS4OXDFHXZ7S2X) |
| Rationale log                    | [`CAOIXDYNW5BYSIE6DPPTMTKMV6TOZAHHQZP6ZNHAT6I6UREM74T6NG4T`](https://stellar.expert/explorer/testnet/contract/CAOIXDYNW5BYSIE6DPPTMTKMV6TOZAHHQZP6ZNHAT6I6UREM74T6NG4T) |
| Oracle guard                     | [`CCZKSG5MN5D444EY3J3WZED75GRGM4R4JGXRLWWUIXGAVYNLJIOTM5OZ`](https://stellar.expert/explorer/testnet/contract/CCZKSG5MN5D444EY3J3WZED75GRGM4R4JGXRLWWUIXGAVYNLJIOTM5OZ) |
| Mock USDC (simulated)            | [`CBFIXKGN7UMG3ACMUEIQ2B3MSBPMEIXAX5LVJDW7ZRH6MTKV2H5TYBR6`](https://stellar.expert/explorer/testnet/contract/CBFIXKGN7UMG3ACMUEIQ2B3MSBPMEIXAX5LVJDW7ZRH6MTKV2H5TYBR6) |
| Mock yield vault (simulated)     | [`CCVVVLG3PWFBUQDO6IIUJJXH3KAANF4AVK5GB3INKGLK3PNW7NB7YUR3`](https://stellar.expert/explorer/testnet/contract/CCVVVLG3PWFBUQDO6IIUJJXH3KAANF4AVK5GB3INKGLK3PNW7NB7YUR3) |
| Mock oracle, primary (simulated) | [`CAZM2PCXILDGOJ4DKCXINKCXKE2MSHECIARTXKXCZWCLRY4Z6S34DK6Z`](https://stellar.expert/explorer/testnet/contract/CAZM2PCXILDGOJ4DKCXINKCXKE2MSHECIARTXKXCZWCLRY4Z6S34DK6Z) |
| Mock oracle, backup (simulated)  | [`CCXGO3IQXQBCCECCWDTYQW4QLUZ2YW7C6CISNWFI3EBKJL4VWHGHLHWR`](https://stellar.expert/explorer/testnet/contract/CCXGO3IQXQBCCECCWDTYQW4QLUZ2YW7C6CISNWFI3EBKJL4VWHGHLHWR) |

## What is real and what is simulated

| Real, on testnet                                                                   | Simulated by our own mock contracts                                              |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Vault, Sun Voucher, Reserve, Market, Mandate, Rationale and Oracle Guard contracts | USDC: a SEP-41 token with a public faucet (1,000 per hour)                       |
| Every deposit, mandate, rationale, prediction, settlement, claim and redemption    | Yield: a vault with a fixed 5% APR instead of Blend                              |
| On-chain enforcement of all 13 PRD error codes                                     | Prices: two SEP-40 oracles fed by our feeder from CoinGecko instead of Reflector |
| Agents signing with their own keys, MCP server, indexer from RPC events            | Time: one testnet day is 60 seconds, so a 90 day term matures in 90 minutes      |

The mocks implement the same interfaces as the real protocols (SEP-41, SEP-40 and a small yield-source trait), so pointing the vault at Blend or the guard at Reflector is a constructor address change, not a rewrite.

## The 13 contract errors

| #   | Error                | Where to see it                                                           |
| --- | -------------------- | ------------------------------------------------------------------------- |
| 1   | EarlyWithdrawal      | Home, "Try early" on a stake                                              |
| 2   | InsufficientVouchers | `market_test::predicting_needs_enough_vouchers`                           |
| 3   | CoverageTooLow       | `vault_test::coverage_gate_blocks_minting_when_backing_is_gone`           |
| 4   | StalePrice           | `pnpm oracle stale XLM`, then wait for an XLM arena to resolve            |
| 5   | PriceDeviation       | `pnpm oracle deviate XLM`                                                 |
| 6   | CircuitBreaker       | `pnpm oracle jump XLM`                                                    |
| 7   | MandateExceeded      | `pnpm agents:demo`                                                        |
| 8   | MandateRevoked       | `market_test::agent_stays_inside_its_mandate`, or revoke Sunny in the app |
| 9   | BettingClosed        | `market_test::predictions_close_before_expiry`                            |
| 10  | AssetNotInMandate    | `market_test::agent_stays_inside_its_mandate`                             |
| 11  | MissingRationale     | `pnpm agents:demo`                                                        |
| 12  | AgentNotAllowed      | `pnpm agents:demo` (agent key tries to withdraw principal)                |
| 13  | MarketNotResolvable  | `pnpm agents:demo` (strike 50% away)                                      |

All 13 are covered by `pnpm contracts:test`.

## Architecture

```
packages/
  contracts/   Soroban contracts (Rust, soroban-sdk 30), 48 tests, deploy scripts
  sdk/         Typed TypeScript SDK over generated clients, error table, event index
  agents/      Oracle feeder, Market Creator, Sun Guard keeper, Autopilot, Mandate Compiler
  mcp/         MCP server exposing the SDK as tools, plus an external demo agent
  core/        Framework-free domain: voucher math, scoring, strategy parser
apps/web/      Next.js 16 app: landing page and the /app product, reading chain data
```

- **Vault** takes USDC, moves it to the yield source and mints vouchers equal to 80% of expected yield, gated by a 110% coverage ratio. Principal comes back in full at maturity. Agents registered for an owner get `AgentNotAllowed` if they try to withdraw.
- **Sun Voucher** is SEP-41 (OpenZeppelin Stellar Contracts) with restricted transfers: one side must be the market, reserve or vault, so there is no secondary market.
- **Market** runs parimutuel YES/NO arenas. Agents predict through `predict_for`, which consumes a committed rationale and checks the owner's mandate before moving vouchers. A 2% fee on the losing pool is burned, which raises coverage.
- **Oracle Guard** reads two SEP-40 feeds and rejects stale prices, more than 2% deviation from the median, and more than 15% moves in an hour. Arenas that cannot settle for 30 minutes are voided and refunded.
- **Rationale** hashes the agent's reasoning on-chain (`sha256`) and stores the text in the event, so anyone can verify what the agent said before it acted.
- The web app indexes contract events from Stellar RPC (`getEvents`) for the feed, leaderboard and activity. Writes are signed in the browser.

## Risks and honesty notes

- Testnet only. The contracts are not audited.
- "No-loss" means no loss from predictions. A real yield source would still carry smart-contract and bad-debt risk.
- Vouchers advance expected yield. If real yield falls short, redemption pays pro-rata from the reserve, and the coverage gate pauses new minting.
- RPC keeps events for about 7 days, so the feed and leaderboard show the last week of activity.
- Redeemable prizes may count as gambling in some places. This is a testnet experiment, not a financial product, and not legal advice.
- Prior art: PoolTogether-style no-loss savings, Private Lossless Prediction Market (ETHOnline 2021), PaperBet, Sui Shot, and the Stellar No Loss Lottery. Sunnyfi differs by advancing yield as vouchers usable across many arenas, and by letting agents play under on-chain mandates with committed reasoning.

Development rules live in [AGENTS.md](AGENTS.md).
