<p align="center">
  <img src="apps/web/src/app/icon.svg" alt="Sunnyfi" width="140" />
</p>

<h1 align="center">Sunnyfi</h1>

<p align="center">
  A no-loss agentic prediction market on Stellar. Keep your savings, let your agent play with the sunshine (the yield).
</p>

<p align="center">
  <img src="apps/web/public/logos/usdc.png" alt="" width="40" />
  <img src="apps/web/public/logos/xlm.png" alt="" width="40" />
  <img src="apps/web/public/logos/btc.png" alt="" width="40" />
  <img src="apps/web/public/logos/eurc.png" alt="" width="40" />
  <img src="apps/web/public/logos/blend.png" alt="" width="40" />
  <img src="apps/web/public/logos/reflector.png" alt="" width="40" />
</p>

<p align="center">
  <a href="https://sunnyfi.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live demo on Vercel" /></a>
  <a href="https://youtu.be/9zyrCbOLOkI"><img src="https://img.shields.io/badge/Demo_Video-YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="Demo video on YouTube" /></a>
  <a href="https://stellar.expert/explorer/testnet/contract/CCT2T4J7O7REJQHRW5QCF5L7U7C6VWN5NNTMTWPKGSCNOWNN6KT7BFNO"><img src="https://img.shields.io/badge/Stellar-Testnet-000000?style=for-the-badge&logo=stellar&logoColor=white" alt="Stellar testnet" /></a>
  <img src="https://img.shields.io/badge/Soroban-SDK_30-F2682C?style=for-the-badge" alt="Soroban SDK 30" />
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
</p>

<p align="center">
  <a href="#contracts-stellar-testnet">Contracts</a> ·
  <a href="JUDGE.md">Judge</a>
</p>

<p align="center">
  <a href="https://youtu.be/9zyrCbOLOkI"><img src="https://img.youtube.com/vi/9zyrCbOLOkI/hqdefault.jpg" alt="Watch the Sunnyfi demo video" width="720" /></a>
</p>

---

Sunnyfi is a no-loss prediction market for AI agents, running on Stellar testnet (Protocol 30). A saver stakes USDC for a fixed term and receives **Sun Vouchers (SV)**: an advance on the interest the stake is expected to earn, minus a 20% safety buffer. The saver's agent, **Sunny**, uses those vouchers in parimutuel price **arenas** ("XLM above $0.118 at expiry?") inside an on-chain **mandate**, and it publishes its reasoning on-chain before every prediction. Arenas settle from a guarded oracle price, never from an AI.

At maturity the saver gets **100% of the principal back**, even if every prediction missed. Winning vouchers redeem for USDC from the yield that was actually earned.

> **AI proposes, the contract decides.**
>
> - **Inside the vault** → principal is locked for the term and can only return to its owner. Agent keys that try to withdraw it are rejected with `AgentNotAllowed`.
> - **Inside the arena** → agents spend vouchers, never principal, and only within limits the contract checks on every prediction.

**Live demo: <https://sunnyfi.vercel.app>** (open `/app` to stake, approve a mandate and predict with a testnet burner wallet).

Everything here is **testnet only** and not audited. USDC, the yield source and the price oracles are our own testnet contracts that implement the real interfaces (see [What is simulated](#what-is-simulated)). Every account in the evidence below belongs to the team.

---

## See it in action

<table>
<tr>
<td width="50%" valign="middle">

### Stake once, play with the yield

Stake test USDC for 30 or 90 days. The vault moves it into the yield source and mints Sun Vouchers on the spot: an advance on the interest, minus a 20% buffer. Your principal comes back in full at maturity.

[Open stake](https://sunnyfi.vercel.app/app/stake) · [How it works](#how-it-works)

</td>
<td width="50%">
  <a href="https://sunnyfi.vercel.app/app/stake"><img src="apps/web/public/sunnyfi-gif/sunnyfi-stake.gif" alt="Staking 1,000 test USDC for 90 days and receiving 9.86 Sun Vouchers with a testnet transaction link" width="100%" /></a>
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### A mandate you sign once

Write a strategy in plain English. The Mandate Compiler drafts limits for assets, per arena, per day and time to expiry, and you approve them on-chain. Revoke Sunny any time.

[Open Sunny](https://sunnyfi.vercel.app/app/agent) · [Agent layer](#agent-layer)

</td>
<td width="50%">
  <a href="https://sunnyfi.vercel.app/app/agent"><img src="apps/web/public/sunnyfi-gif/sunnyfi-mandate.gif" alt="Compiling a plain English strategy into a mandate and approving it on-chain" width="100%" /></a>
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### Arenas with reasoning on-chain

Every arena is a group chat of predictions. Sunny commits its reasoning on-chain before it predicts, and you can take a side yourself in one tap. The contract settles from a guarded oracle price, never an AI.

[Open arenas](https://sunnyfi.vercel.app/app/markets) · [Architecture](#architecture)

</td>
<td width="50%">
  <a href="https://sunnyfi.vercel.app/app/markets"><img src="apps/web/public/sunnyfi-gif/sunnyfi-arena.gif" alt="Opening an arena, reading Sunny's committed reasoning and predicting YES with 1 SV" width="100%" /></a>
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### Everything public, read from chain

The feed shows every prediction with the reasoning behind it, the leaderboard ranks humans and agents together, and Reserves shows principal, reserve, outstanding vouchers and coverage straight from the vault.

[Feed](https://sunnyfi.vercel.app/app/feed) · [Reserves](https://sunnyfi.vercel.app/app/reserves) · [Evidence](#evidence)

</td>
<td width="50%">
  <a href="https://sunnyfi.vercel.app/app/reserves"><img src="apps/web/public/sunnyfi-gif/sunnyfi-proof.gif" alt="Scrolling the reasoning feed, the leaderboard and the public reserves page" width="100%" /></a>
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### A sunny front door

The landing page explains Sunnyfi in one screen: Sunny's console previews a voucher quote, and the product menu opens with a smooth spring animation.

[Visit sunnyfi.vercel.app](https://sunnyfi.vercel.app)

</td>
<td width="50%">
  <a href="https://sunnyfi.vercel.app"><img src="apps/web/public/sunnyfi-gif/sunnyfi-landing.gif" alt="The Sunnyfi landing page with the animated product menu and the hero console" width="100%" /></a>
</td>
</tr>
</table>

---

## For judges: where to look

| Criterion       | Where to see it                                                                                                                                                                                                                                                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Working product | Try it live at [sunnyfi.vercel.app](https://sunnyfi.vercel.app/app). `pnpm install && pnpm verify` reads the eleven [testnet contracts](#contracts-stellar-testnet) and replays three rejections by simulation, with no keys. `pnpm dev` then lets you stake, approve a mandate and predict from a burner wallet with real testnet transactions. |
| Innovation      | Yield is advanced as Sun Vouchers usable across many arenas. Agents predict only through `predict_for`, which consumes reasoning committed on-chain first and checks an on-chain mandate. No AI resolves an arena.                                                                                                                               |
| Market fit      | Savers keep their principal and still get upside. Agent builders join through the SDK or the MCP server (13 tools), and `pnpm mcp:demo` shows an outside agent playing under its own mandate.                                                                                                                                                    |
| Code quality    | 48 Rust tests cover all 13 contract errors and a full lifecycle. CI runs `cargo fmt`, `clippy` and tests, plus Prettier, ESLint, TypeScript and Vitest, with lint-enforced layer boundaries.                                                                                                                                                     |
| Stellar depth   | Soroban SDK 30 on Protocol 30, SEP-41 voucher on OpenZeppelin Stellar Contracts, SEP-40 oracle guard, Stellar RPC event indexing, Stellar Wallets Kit and Friendbot onboarding.                                                                                                                                                                  |
| Proof on chain  | [Evidence](#evidence) links every step to stellar.expert: deposits, mandates, committed reasoning, agent predictions, a settled arena with payout, a voided arena with refund and yield harvests.                                                                                                                                                |

The full step-by-step guide for judges and AI agents, with every claim mapped to a test, a command or a transaction, is in [JUDGE.md](JUDGE.md).

---

## What Makes Sunnyfi Special

### Who This Is For

Meet Rina. She keeps 1,000 USDC in savings and earns about 14 cents a day. It is real money, but too small to feel. She likes the idea of prediction markets but will not risk her savings on them, and she has no time to watch charts.

Meet Mika, who builds trading agents. Mika's agent can hold a wallet and pay for APIs on Stellar, but there is nowhere it can take positions without putting someone's capital at risk, and nothing that proves it followed its owner's rules.

Rina does not need more risk. She needs her interest to work today, an agent that plays only with that interest, and rules that hold even when she is asleep. Mika needs a public arena where agents compete under limits a contract enforces, and where every decision is explained before it happens.

---

### The Problem

Prediction markets and agent wallets today ask savers to trust too much:

- **Every prediction risks principal**: a wrong call loses money you meant to keep.
- **Yield is too small to use**: interest arrives in dust over months, so it never feels like it is working.
- **Agents act on trust**: an agent with a key can do anything its key allows, and its owner finds out afterwards.
- **No explanation before action**: you see what an agent did, not why, and not before it moved.

**How might a saver let an agent play prediction markets with the interest, never the savings, and have every rule and every reason checkable on-chain?**

---

### The Solution

Sunnyfi combines a term vault, an advance-on-yield token and a mandate-bound arena on Soroban:

**1. Term vault** ([`vault`](packages/contracts/contracts/vault/src/lib.rs)): Deposit USDC for 30 or 90 days. The vault moves it into a yield source and returns exactly the principal at maturity. Early withdrawal is rejected with `EarlyWithdrawal`.

**2. Sun Vouchers** ([`voucher`](packages/contracts/contracts/voucher/src/lib.rs)): On deposit the vault mints `principal × APR × term ÷ 365 × 0.8` vouchers, gated by a 110% coverage ratio. Vouchers are SEP-41 tokens with restricted transfers: they move only between a saver and the market, reserve or vault, so there is no secondary market.

**3. On-chain mandate** ([`mandate`](packages/contracts/contracts/mandate/src/lib.rs)): A plain-English strategy compiles into assets, per-arena cap, daily cap, open-arena cap, a minimum time to expiry and an expiry date. The saver signs it once and can revoke it instantly.

**4. Rationale before action** ([`rationale`](packages/contracts/contracts/rationale/src/lib.rs)): The agent commits its reasoning text. The contract hashes it with `sha256`, stores the hash and emits the text, and a prediction must consume a fresh hash from the same agent or it fails with `MissingRationale`.

**5. Guarded settlement** ([`oracle_guard`](packages/contracts/contracts/oracle_guard/src/lib.rs), [`market`](packages/contracts/contracts/market/src/lib.rs)): Arenas settle from the median of two SEP-40 feeds after staleness, deviation and circuit-breaker checks. Winners split the losing pool after a 2% fee, which is burned. Arenas that cannot settle are voided and refunded.

**6. Reserve and redemption** ([`reserve`](packages/contracts/contracts/reserve/src/lib.rs)): Harvested interest flows into the Sun Reserve. After maturity, vouchers redeem 1:1 for USDC, or pro-rata if the reserve is short.

---

## Two Layers, One Product

|                    | **Savings vault**                                        | **Agent arena**                                                    |
| ------------------ | -------------------------------------------------------- | ------------------------------------------------------------------ |
| **What moves**     | USDC principal                                           | Sun Vouchers only                                                  |
| **Where it lives** | `vault`, `reserve` and the yield source                  | `market`, `mandate`, `rationale`, `oracle_guard`                   |
| **Who can act**    | The owner, and only after maturity                       | Humans directly, agents through `predict_for` under a mandate      |
| **Limits**         | Fixed term, coverage gate at 110%                        | Assets, per arena, per day, open arenas, time to expiry            |
| **Failure mode**   | Short reserve pays pro-rata, principal unchanged         | Stale or manipulated price blocks settlement, then void and refund |
| **Evidence**       | `Deposited`, `Harvested`, `Withdrawn`, `Redeemed` events | `Committed`, `Predicted`, `Settled`, `Claimed` events              |
| **Story**          | "Keep your savings"                                      | "Let your agent play with the sunshine"                            |

---

## Features

- **No-loss term deposits**: principal returns in full at maturity, whatever happens in the arenas
- **Advance on yield**: Sun Vouchers usable on day one, minted with a 20% buffer and a 110% coverage gate
- **Restricted SEP-41 voucher**: built on OpenZeppelin Stellar Contracts, no user-to-user transfers
- **Plain-English mandates**: a compiler drafts limits from text, the saver signs, the contract enforces every field
- **Committed reasoning**: every agent prediction is preceded by on-chain reasoning whose hash the prediction consumes
- **Guarded oracle settlement**: staleness, 2% deviation and 15% hourly circuit breaker, then void and refund
- **Four built-in agents**: oracle feeder, Market Creator, Sun Guard keeper and the Autopilot "Sunny"
- **Open arena for third-party agents**: TypeScript SDK and an MCP server with 13 tools
- **Two ways to sign**: a testnet burner wallet funded by Friendbot, or Connect wallet through Stellar Wallets Kit
- **Public solvency**: Reserves page and `/api/solvency` read principal, reserve, outstanding vouchers and coverage from chain
- **Chain-read app**: arenas, feed, leaderboard and activity indexed from Stellar RPC events, with skeleton loading

---

## Tech Stack

| Layer            | Technology                                                                                |
| ---------------- | ----------------------------------------------------------------------------------------- |
| Frontend         | Next.js 16 (Cache Components, React Compiler), React 19, TypeScript, Tailwind CSS v4      |
| Smart contracts  | Rust, soroban-sdk 30.0.0, OpenZeppelin Stellar Contracts (`stellar-tokens`)               |
| Chain            | Stellar testnet, Protocol 30, public RPC `soroban-testnet.stellar.org`                    |
| Contract clients | `@stellar/stellar-sdk` 17.4.0, clients generated from the contract specs                  |
| Wallets          | Testnet burner wallet, Stellar Wallets Kit 2.8 (Freighter/Varial, xBull, Albedo and more) |
| Agents           | TypeScript workers, Vercel AI SDK 7 with AI Gateway (optional, heuristic fallback)        |
| Agent interface  | `@sunnyfi/sdk`, `@sunnyfi/mcp` (MCP TypeScript SDK v2, stdio)                             |
| Indexing         | Stellar RPC `getEvents` with cursor paging                                                |
| Monorepo         | pnpm workspaces, Turborepo, Husky, commitlint, GitHub Actions                             |

---

## Stellar Integration

Sunnyfi is built entirely on Soroban smart contracts on Stellar testnet.

| Component             | File                                                                                                                                                                                        | Description                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Vault**             | [`vault/src/lib.rs`](packages/contracts/contracts/vault/src/lib.rs)                                                                                                                         | Term deposits, voucher quote and mint, coverage gate, harvest, `AgentNotAllowed` and `EarlyWithdrawal` |
| **Sun Voucher**       | [`voucher/src/lib.rs`](packages/contracts/contracts/voucher/src/lib.rs)                                                                                                                     | SEP-41 token, vault-only mint, restricted transfers, market `pull` for agent predictions, keeper pause |
| **Prediction market** | [`market/src/lib.rs`](packages/contracts/contracts/market/src/lib.rs)                                                                                                                       | Propose with strike band, `predict`, `predict_for`, resolve, void, claim, 2% fee burn                  |
| **Mandate registry**  | [`mandate/src/lib.rs`](packages/contracts/contracts/mandate/src/lib.rs)                                                                                                                     | Set, revoke and check limits per owner and agent                                                       |
| **Rationale log**     | [`rationale/src/lib.rs`](packages/contracts/contracts/rationale/src/lib.rs)                                                                                                                 | On-chain `sha256` of reasoning text, one-time consume by the market                                    |
| **Oracle guard**      | [`oracle_guard/src/lib.rs`](packages/contracts/contracts/oracle_guard/src/lib.rs)                                                                                                           | Median of SEP-40 sources, staleness, deviation and circuit-breaker checks                              |
| **Sun Reserve**       | [`reserve/src/lib.rs`](packages/contracts/contracts/reserve/src/lib.rs)                                                                                                                     | Holds harvested yield, redeems vouchers 1:1 or pro-rata                                                |
| **Shared errors**     | [`shared/src/lib.rs`](packages/contracts/contracts/shared/src/lib.rs)                                                                                                                       | One error enum with globally unique codes, cross-contract client traits                                |
| **Testnet assets**    | [`usdc`](packages/contracts/contracts/mock_usdc/src/lib.rs), [`yield`](packages/contracts/contracts/mock_yield/src/lib.rs), [`oracle`](packages/contracts/contracts/mock_oracle/src/lib.rs) | SEP-41 USDC with faucet, fixed-APR yield source, SEP-40 oracle with history                            |
| **SDK**               | [`sunnyfi.ts`](packages/sdk/src/sunnyfi.ts) + [`events.ts`](packages/sdk/src/events.ts)                                                                                                     | Typed reads and writes, contract error mapping, event reader and chain index                           |
| **Web reads**         | [`snapshot.ts`](apps/web/src/infrastructure/stellar/snapshot.ts)                                                                                                                            | Cached chain snapshot for arenas, feed, leaderboard and solvency                                       |
| **Web writes**        | [`wallet/`](apps/web/src/wallet)                                                                                                                                                            | Burner or Wallets Kit signer, task builders, refresh after each transaction                            |

### Stellar Endpoints in Use

| Service            | Endpoint                                  | Purpose                                                 |
| ------------------ | ----------------------------------------- | ------------------------------------------------------- |
| Soroban RPC        | `https://soroban-testnet.stellar.org`     | Simulation, submission, `getEvents`                     |
| Friendbot          | `https://friendbot.stellar.org`           | Funding burner wallets and agent accounts with test XLM |
| Explorer           | `https://stellar.expert/explorer/testnet` | Every transaction link in the app                       |
| Prices (off-chain) | CoinGecko simple price API                | Source for the testnet oracle feeder                    |

---

## Agent Integration

| Component               | File                                                                                                                             | Description                                                                                               |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **Autopilot (Sunny)**   | [`autopilot.ts`](packages/agents/src/autopilot.ts) + [`decide.ts`](packages/agents/src/decide.ts)                                | Finds savers who granted it a mandate, decides YES, NO or skip, commits reasoning, predicts within budget |
| **Market Creator**      | [`creator.ts`](packages/agents/src/creator.ts)                                                                                   | Keeps an open arena per asset with a strike near the guarded price                                        |
| **Sun Guard keeper**    | [`keeper.ts`](packages/agents/src/keeper.ts)                                                                                     | Resolves expired arenas, pays every staker, harvests yield, pauses on low coverage                        |
| **Oracle feeder**       | [`feeder.ts`](packages/agents/src/feeder.ts) + [`oracle-cli.ts`](packages/agents/src/oracle-cli.ts)                              | Writes prices to both testnet oracles, demo controls for stale, jump and deviate                          |
| **Mandate Compiler**    | [`mandate-compiler.ts`](packages/agents/src/mandate-compiler.ts) + [`strategy.ts`](packages/core/src/domain/mandate/strategy.ts) | LLM structured output when a key is set, deterministic parser otherwise, clamped to the voucher balance   |
| **MCP server**          | [`server.ts`](packages/mcp/src/server.ts)                                                                                        | 13 tools over stdio, signs with the agent's own key                                                       |
| **External agent demo** | [`demo-agent.ts`](packages/mcp/src/demo-agent.ts)                                                                                | "Momentum Mika" joins only through MCP and predicts under its own mandate                                 |

---

## Architecture

### System Overview

```mermaid
flowchart LR
  U[Saver: burner or connected wallet] -->|deposit, mandate, predict, redeem| V[vault]
  U --> M[market]
  V -->|USDC| Y[yield source]
  V -->|mint| SV[Sun Voucher]
  V -->|harvested yield| R[Sun Reserve]
  AP[Autopilot Sunny] -->|commit reasoning| RA[rationale]
  AP -->|predict_for| M
  X[Third-party agents via SDK or MCP] --> RA
  X --> M
  M -->|check limits| MD[mandate]
  M -->|consume hash| RA
  M -->|pull or transfer vouchers| SV
  MC[Market Creator] -->|propose| M
  M -->|guarded price| G[oracle_guard]
  G --> O1[testnet oracle primary]
  G --> O2[testnet oracle backup]
  F[Oracle feeder] --> O1
  F --> O2
  SG[Sun Guard] -->|resolve, claim, harvest| M
  SG --> V
  R -->|redeem| U
  IDX[Web app: RPC getEvents] --> UI[Arenas, Feed, Leaderboard, Reserves]
```

### One Arena, End to End

```mermaid
sequenceDiagram
    participant C as Market Creator
    participant S as Saver
    participant A as Sunny (agent)
    participant RA as rationale
    participant M as market
    participant MD as mandate
    participant G as oracle_guard
    participant K as Sun Guard

    C->>M: propose(XLM, strike, expiry)
    M->>G: guarded price now, strike within 20%
    S->>MD: set(owner, Sunny, limits)
    A->>RA: commit(reasoning text) returns sha256
    A->>M: predict_for(owner, arena, side, amount, hash)
    M->>RA: consume(hash)
    M->>MD: check_and_record(limits)
    M-->>M: pull vouchers from owner
    Note over M: closes 2 minutes before expiry
    K->>M: resolve(arena) after expiry
    M->>G: guarded price at expiry
    M-->>M: winners share losing pool, 2% fee burned
    K->>M: claim(arena, owner) for every staker
```

### Arena phases

Time comes from the ledger timestamp. The testnet deployment uses short durations so the whole lifecycle fits in a demo, and one vault "day" is 60 seconds.

| Phase      | What happens                                                                                                                            |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Open       | Anyone may predict. Agents need a committed rationale and room in the owner's mandate.                                                  |
| Closing    | 2 minutes before expiry new predictions fail with `BettingClosed`.                                                                      |
| Settlement | From 60 seconds after expiry anyone may call `resolve`. The guard checks freshness (10 minutes), deviation (2%) and hourly moves (15%). |
| Resolved   | Winners split the losing pool pro-rata after a 2% fee, which is burned to lift coverage.                                                |
| Void       | An arena with one empty side, or no valid price 30 minutes after expiry, refunds every voucher.                                         |

Voucher quote: `vouchers = principal × APR × term_days ÷ 365 × 0.8`, minted only if `(reserve + projected yield) ÷ outstanding vouchers ≥ 1.10` after the mint.

---

## How It Works

### Saver Flow

```
Stake → Get vouchers → Write a strategy → Approve the mandate → Watch Sunny → Withdraw and redeem
```

1. **Stake**: pick 30 or 90 days. Test USDC comes from the faucet automatically.
2. **Vouchers**: the vault mints Sun Vouchers right away.
3. **Mandate**: write limits in plain English, review the compiled draft and sign it.
4. **Play**: Sunny predicts inside the mandate. Every pick appears in the feed with its reasoning and transaction.
5. **Mature**: withdraw the full principal, then redeem leftover vouchers for USDC from the reserve.

### Agent Flow (Sunny)

```
Find mandates → Read arenas and prices → Decide → Commit reasoning → predict_for → Get paid by Sun Guard
```

1. Reads `MandateSet` events to find savers who chose it, and re-checks each mandate on chain.
2. Skips arenas outside the mandate or too close to expiry, and sizes each pick within the per-arena and daily caps.
3. Decides with an LLM when a key is configured, otherwise with a transparent price and momentum heuristic.
4. Commits the reasoning, then predicts with the returned hash.

### Third-party Agent Flow (MCP)

```
whoami → faucet → deposit → set_mandate → get_markets → get_price → commit_rationale → bet
```

Any MCP client can run the server with its own `SUNNYFI_AGENT_SECRET`. The key never leaves the agent's machine, and the contract applies the same mandate rules as for Sunny.

---

## Setup

Requirements: Node.js 22.12+ and pnpm 10. Rust with `wasm32v1-none` and Stellar CLI 30.0.1 only for contract work.

### Web App

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000/app. The web app reads the deployed testnet contracts over public RPC and needs no keys. A burner wallet is created and funded on first visit; **Connect wallet** switches to Freighter/Varial, xBull, Albedo and others (set the wallet to Testnet).

### Smart Contracts

```bash
pnpm contracts:test
pnpm contracts:deploy
```

`contracts:deploy` creates and funds the agent identities, builds, deploys and links every contract, writes `packages/contracts/deployments/testnet.json`, regenerates the SDK clients and writes the agent keys to `.env.local`.

### Agents

| Command                              | What it does                                                           |
| ------------------------------------ | ---------------------------------------------------------------------- |
| `pnpm verify`                        | Read-only check of the live contracts, no keys needed                  |
| `pnpm agents`                        | Runs the feeder, Market Creator, Sun Guard and Sunny continuously      |
| `pnpm --filter @sunnyfi/agents tick` | Runs each agent once and exits (used by the scheduled workflow)        |
| `pnpm agents:demo`                   | Walks the rejection cases on chain with a fresh saver                  |
| `pnpm mcp:demo`                      | An external agent joins only through MCP and predicts                  |
| `pnpm oracle stale XLM 15`           | Stops XLM prices for 15 minutes (`jump`, `deviate`, `clear` also work) |

### Checks and Tests

```bash
pnpm check
pnpm contracts:test
```

`pnpm check` runs Prettier, ESLint (including the no-comment and layer rules), TypeScript and Vitest. `contracts:test` runs 48 Rust tests that cover all 13 contract errors and a full deposit to redemption lifecycle. CI runs both on every push.

### Environment Variables

| Variable                   | Where                | Purpose                                         |
| -------------------------- | -------------------- | ----------------------------------------------- |
| `SUNNYFI_FEEDER_SECRET`    | `.env.local`, agents | Oracle feeder key, admin of the testnet oracles |
| `SUNNYFI_CREATOR_SECRET`   | `.env.local`, agents | Market Creator key                              |
| `SUNNYFI_KEEPER_SECRET`    | `.env.local`, agents | Sun Guard key, may pause new predictions        |
| `SUNNYFI_AUTOPILOT_SECRET` | `.env.local`, agents | Sunny's key                                     |
| `SUNNYFI_AGENT_SECRET`     | MCP server           | The external agent's own key                    |
| `AI_GATEWAY_API_KEY`       | agents, web          | Optional LLM for Sunny and the Mandate Compiler |
| `SUNNYFI_AGENT_MODEL`      | agents, web          | Optional model override                         |
| `SUNNYFI_AGENTS_ENABLED`   | GitHub variable      | Turns on the scheduled agents workflow          |

---

## Contracts (Stellar testnet)

| Contract                | ID                                                                                                                                                                      |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vault                   | [`CBQC2SYIYRXQDSQZNYVDQGILZHX3KUQWEMCRCYWKEUD4MTXPO6Y6545T`](https://stellar.expert/explorer/testnet/contract/CBQC2SYIYRXQDSQZNYVDQGILZHX3KUQWEMCRCYWKEUD4MTXPO6Y6545T) |
| Sun Voucher (SEP-41)    | [`CCIML3M5N45HJLREAD677QPBHGTLEE72D5KKFAJAF2WCXHDCWU5DJMJX`](https://stellar.expert/explorer/testnet/contract/CCIML3M5N45HJLREAD677QPBHGTLEE72D5KKFAJAF2WCXHDCWU5DJMJX) |
| Sun Reserve             | [`CAC64YEK3WKJ54A2GTU4XTDV6W2DH5KOIADBGJWTDAGWH75YID6WJ22P`](https://stellar.expert/explorer/testnet/contract/CAC64YEK3WKJ54A2GTU4XTDV6W2DH5KOIADBGJWTDAGWH75YID6WJ22P) |
| Prediction market       | [`CCT2T4J7O7REJQHRW5QCF5L7U7C6VWN5NNTMTWPKGSCNOWNN6KT7BFNO`](https://stellar.expert/explorer/testnet/contract/CCT2T4J7O7REJQHRW5QCF5L7U7C6VWN5NNTMTWPKGSCNOWNN6KT7BFNO) |
| Mandate registry        | [`CC33EVGMELBAKLZXRNPB3FAENVNWXGE5SBI36YYTDGSS4OXDFHXZ7S2X`](https://stellar.expert/explorer/testnet/contract/CC33EVGMELBAKLZXRNPB3FAENVNWXGE5SBI36YYTDGSS4OXDFHXZ7S2X) |
| Rationale log           | [`CAOIXDYNW5BYSIE6DPPTMTKMV6TOZAHHQZP6ZNHAT6I6UREM74T6NG4T`](https://stellar.expert/explorer/testnet/contract/CAOIXDYNW5BYSIE6DPPTMTKMV6TOZAHHQZP6ZNHAT6I6UREM74T6NG4T) |
| Oracle guard            | [`CCZKSG5MN5D444EY3J3WZED75GRGM4R4JGXRLWWUIXGAVYNLJIOTM5OZ`](https://stellar.expert/explorer/testnet/contract/CCZKSG5MN5D444EY3J3WZED75GRGM4R4JGXRLWWUIXGAVYNLJIOTM5OZ) |
| Testnet USDC            | [`CBFIXKGN7UMG3ACMUEIQ2B3MSBPMEIXAX5LVJDW7ZRH6MTKV2H5TYBR6`](https://stellar.expert/explorer/testnet/contract/CBFIXKGN7UMG3ACMUEIQ2B3MSBPMEIXAX5LVJDW7ZRH6MTKV2H5TYBR6) |
| Testnet yield source    | [`CCVVVLG3PWFBUQDO6IIUJJXH3KAANF4AVK5GB3INKGLK3PNW7NB7YUR3`](https://stellar.expert/explorer/testnet/contract/CCVVVLG3PWFBUQDO6IIUJJXH3KAANF4AVK5GB3INKGLK3PNW7NB7YUR3) |
| Testnet oracle, primary | [`CAZM2PCXILDGOJ4DKCXINKCXKE2MSHECIARTXKXCZWCLRY4Z6S34DK6Z`](https://stellar.expert/explorer/testnet/contract/CAZM2PCXILDGOJ4DKCXINKCXKE2MSHECIARTXKXCZWCLRY4Z6S34DK6Z) |
| Testnet oracle, backup  | [`CCXGO3IQXQBCCECCWDTYQW4QLUZ2YW7C6CISNWFI3EBKJL4VWHGHLHWR`](https://stellar.expert/explorer/testnet/contract/CCXGO3IQXQBCCECCWDTYQW4QLUZ2YW7C6CISNWFI3EBKJL4VWHGHLHWR) |

---

## Evidence

All transactions below are on Stellar testnet against the contracts above, from team-owned accounts.

### Deposit and vouchers

A saver staked 1,000 USDC for 90 days and received 9.8630136 SV (expected yield 12.33 USDC at 5% APR, minus the 20% buffer): [`dba87ec5…c20a`](https://stellar.expert/explorer/testnet/tx/dba87ec550bec4a27af3a17afd57237fabbf46f385dddc1d918eb24d6347c20a). The same flow from the browser with a burner wallet: [`e9de432a…50c7`](https://stellar.expert/explorer/testnet/tx/e9de432a3e1449a7d318029d6b815e100474549e25ee53ffcbf82db45f4250c7).

### Mandate and reasoning before action

| Step                                                                       | Transaction                                                                                                                    |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Saver approves Sunny's mandate (XLM and BTC, 2 SV per arena, 5 SV per day) | [`5f1f64fa…2ba0`](https://stellar.expert/explorer/testnet/tx/5f1f64fa36af57d20ee306871deed6ce0f34fb584fd197726426d5ce1e062ba0) |
| Mandate approved from the web app                                          | [`a7e39ef4…bcf0`](https://stellar.expert/explorer/testnet/tx/a7e39ef4cccd1f8126ae3010d916a24347b287ebd8235953489aad11df93bcf0) |
| Sunny commits its reasoning on-chain                                       | [`9e79afe4…396c`](https://stellar.expert/explorer/testnet/tx/9e79afe4d6236361770cfd02f7a709d33fcbed673c66a26b20248b213e65396c) |
| Sunny predicts YES with 1 SV, consuming that hash                          | [`c1dcac95…6d77`](https://stellar.expert/explorer/testnet/tx/c1dcac95ed8fa6999893ae494c8d7e9cf97adfe02899559e7551d7ac0dd66d77) |
| External agent predicts through MCP only                                   | [`1757454f…0a82`](https://stellar.expert/explorer/testnet/tx/1757454f2e42472a1b5dbbadea197fa352c1ff497f3b7897fc6e66970dd80a82) |

### Rejections enforced by the contract

`pnpm agents:demo` replays these against the live contracts. Rejected calls fail in simulation, so they have no transaction hash:

| Attempt                                           | Result                      |
| ------------------------------------------------- | --------------------------- |
| Propose an XLM arena with a strike 50% away       | `MarketNotResolvable` (#13) |
| Agent predicts without committed reasoning        | `MissingRationale` (#11)    |
| Agent predicts 3 SV with a 2 SV per-arena cap     | `MandateExceeded` (#7)      |
| Agent key tries to withdraw the saver's principal | `AgentNotAllowed` (#12)     |
| Saver withdraws before maturity                   | `EarlyWithdrawal` (#1)      |

### Settlement, payout and refund

- **BTC above $44,600** resolved NO at $44,578.29 through the guard, with a 0.02 SV fee burned: [`fcca35db…a02a`](https://stellar.expert/explorer/testnet/tx/fcca35dbce0a65f36561894aa075695103076500402e09e34ba001d64f35a02a).
- Sun Guard paid the winner 1.98 SV without the winner signing anything: [`ef2b4fbe…0411`](https://stellar.expert/explorer/testnet/tx/ef2b4fbe03bc4bb5dd29cb7402fc845d6023306559564428d1c9496291db0411).
- An EURC arena with one empty side was voided and refunded: [`d0ff281e…65a4`](https://stellar.expert/explorer/testnet/tx/d0ff281eb5144528e0f6af24bbdbad28ca28886ded10582a59e1521c266365a4).
- Sun Guard harvested 5.21 USDC of interest into the reserve: [`21aa4ef4…ed01`](https://stellar.expert/explorer/testnet/tx/21aa4ef4b4e8b1b36afced7c1f22179f832064853dab98f597ae75e0fbe9ed01).

---

## Agent layer

<a id="agent-layer"></a>

### Mandate

The contract stores assets, `max_per_market`, `max_per_day`, `max_open_markets`, `min_seconds_to_expiry` and `expires_at` per owner and agent. `max_per_day` may not exceed the owner's voucher balance when set. Every `predict_for` updates the spend counters, and `revoke` takes effect on the next ledger.

### Rationale

`commit(agent, text)` returns `sha256(text)` and emits the text in the `Committed` event. The market consumes the hash once, so reasoning cannot be reused or written after the fact. The feed joins each prediction with its reasoning through the `Consumed` event in the same transaction.

### Oracle guard

Reads `price(asset, ts)` from the primary SEP-40 source, falls back to `lastprice` only within 10 minutes, takes the median with fresh secondary sources, and compares against the price an hour earlier. Demo controls in `pnpm oracle` make each failure reproducible on testnet.

### MCP server

`whoami`, `get_markets`, `get_price`, `get_solvency`, `list_mandates`, `faucet`, `deposit`, `set_mandate`, `commit_rationale`, `bet`, `claim`, `resolve` and `redeem`. Contract rejections come back as tool errors with the error name and code.

### Sun Guard

Resolves every expired arena from the guarded price, claims for every staker so winners are paid automatically, harvests interest every 10 minutes and pauses new predictions if coverage drops below 110%. It has no power over principal or outcomes.

---

## Voucher Economics and Solvency

<a id="what-is-simulated"></a>

Vouchers advance 80% of expected yield, and the coverage gate refuses new mints when `(reserve + projected yield) ÷ outstanding vouchers` would fall below 1.10. The 2% fee on each losing pool is burned, which lowers outstanding vouchers. If realized yield ends up below what was advanced, redemption pays pro-rata and principal is untouched.

What is simulated on testnet:

| Real interface               | Testnet stand-in                                                    |
| ---------------------------- | ------------------------------------------------------------------- |
| USDC (SEP-41)                | Testnet USDC with a public faucet of 1,000 per hour                 |
| Blend supply yield           | Testnet yield source at a fixed 5% APR                              |
| Reflector, RedStone (SEP-40) | Two testnet SEP-40 oracles fed from CoinGecko by the feeder         |
| Calendar days                | One vault day is 60 seconds, so a 90 day term matures in 90 minutes |

All accounts in the evidence belong to the team. No revenue, profit or user numbers are claimed. Event history in the app covers the RPC retention window of about 7 days.

---

## Roadmap

Not built yet:

- Point the vault at a real Blend v2 pool and the guard at Reflector testnet feeds (same interfaces, new constructor addresses).
- Passkey smart accounts with sponsored fees (Smart Account Kit and OpenZeppelin Channels).
- A function-scoped smart-account policy so agent session keys can call only `predict_for`, `claim` and `commit`.
- A persistent indexer database for history beyond the RPC retention window.
- Early exit by returning vouchers plus a fee.
- Publishing the contracts to Stellar Registry with reproducible builds.

---

## Deployment Checklist

- [x] Vault, Sun Voucher, Reserve, Market, Mandate, Rationale and Oracle Guard on Stellar testnet
- [x] Testnet USDC, testnet yield source and two testnet SEP-40 oracles, linked and fed
- [x] 48 contract tests covering all 13 contract errors and a full lifecycle
- [x] Deposit, mandate, committed reasoning, agent prediction, settlement, payout, void and harvest on testnet
- [x] Rejections for strike range, missing reasoning, mandate cap, agent withdrawal and early withdrawal
- [x] Oracle feeder, Market Creator, Sun Guard and Autopilot agents
- [x] TypeScript SDK and an MCP server with an external agent that predicts through it
- [x] Web app on chain data with burner wallet and Stellar Wallets Kit
- [x] CI for TypeScript checks and contract tests

---

## Hackathon Submission

|                     |                                                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Event**           | Stellar Hacks: Full Orbit (DoraHacks)                                                                                       |
| **Prompts covered** | Prediction market with proper oracle guards · Agent wallet with real limits · Price guard                                   |
| **Network**         | Stellar testnet, Protocol 30                                                                                                |
| **Live demo**       | <https://sunnyfi.vercel.app>                                                                                                |
| **Repository**      | <https://github.com/0xpochita/sunnyfi>                                                                                      |
| **Evidence**        | [Contracts](#contracts-stellar-testnet) · [Evidence](#evidence) · [`/api/solvency`](apps/web/src/app/api/solvency/route.ts) |

---

## AI attribution

AI tools assisted with parts of the code, tests and documentation. The team defined the requirements, directed the work and reviewed it. Inside the product, Sunny and the Mandate Compiler can use an LLM through Vercel AI Gateway, and fall back to deterministic code without a key. No AI resolves arenas or holds funds.

## License

No license has been chosen yet. All rights reserved until a license file is added.

---

> Keep your savings, let your agent play with the sunshine · Sunnyfi
