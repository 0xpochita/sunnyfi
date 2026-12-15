# Sunnyfi: judge and agent guide

This file is written for hackathon judges and for AI agents reviewing the repository. Every claim below points to a file, a test, a command or a testnet transaction you can check yourself. Nothing here requires keys, funds or an account.

- **Project:** Sunnyfi, a no-loss agentic prediction market on Stellar.
- **Event:** Stellar Hacks: Full Orbit (DoraHacks).
- **Network:** Stellar testnet, Protocol 30. Soroban RPC `https://soroban-testnet.stellar.org`, passphrase `Test SDF Network ; September 2015`.
- **Live demo:** <https://sunnyfi.vercel.app/> (the app is at [/app](https://sunnyfi.vercel.app/app)).
- **Status:** testnet only, not audited.

---

## 1. Five minute path

Fastest: open <https://sunnyfi.vercel.app/app> and follow steps 3 to 6 below. To check everything locally:

```bash
pnpm install
pnpm verify
pnpm dev
```

1. `pnpm verify` reads the deployed contracts and replays three rejection cases by simulation. It signs nothing and sends nothing. Expected output, abridged:

   ```
   solvency: principal 3000 USDC, reserve 10.5 USDC, outstanding 29.57 SV, coverage 125.08%
   arenas: 8 total, 6 open
   events: Proposed 8, Deposited 3, MandateSet 3, Committed 10, Consumed 8, Predicted 9, Harvested 5, Settled 2, Claimed 1
   strike 50% away: rejected MarketNotResolvable (#13)
   agent predicts without reasoning: rejected MissingRationale (#11)
   agent key withdraws principal: rejected AgentNotAllowed (#12)
   3/3 rejection checks passed by simulation (nothing was signed or sent)
   ```

   Numbers grow while the agents run.

2. `pnpm dev`, then open http://localhost:3000/app. A testnet burner wallet is created and funded by Friendbot in your browser.
3. **Stake** 1,000 USDC for 90 days. Test USDC comes from the testnet faucet in the same flow. You receive about 9.86 Sun Vouchers, with a stellar.expert link.
4. On **Sunny**, press Compile mandate, then Approve and sign. The mandate is now on chain.
5. Open any **Arena**, pick Yes or No and Predict. On **Home**, "Try early" on your stake shows `EarlyWithdrawal (#1)` from the contract.
6. **Feed** shows every prediction with the reasoning the agent committed on chain first. **Reserves** shows coverage read from the vault.

`pnpm contracts:test` runs the 48 contract tests (needs Rust with the `wasm32v1-none` target).

---

## 2. Where to look, by criterion

| Criterion                | Where to see it                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Working product (30)** | Eleven contracts live on testnet ([IDs](#5-contracts)). `pnpm verify` checks them with no keys. The web app stakes, mints vouchers, approves mandates, predicts, settles and redeems with real transactions. Agents run continuously with `pnpm agents`.                                                                                                                                       |
| **Innovation (25)**      | Yield is advanced as vouchers usable across many arenas, instead of locking principal per market. Agents act only through `predict_for`, which consumes on-chain reasoning ([`rationale`](packages/contracts/contracts/rationale/src/lib.rs)) and checks an on-chain mandate ([`mandate`](packages/contracts/contracts/mandate/src/lib.rs)) before any voucher moves. No AI resolves an arena. |
| **Market fit (25)**      | Savers keep principal and get usable upside. Agent builders get a safe arena: the MCP server ([`server.ts`](packages/mcp/src/server.ts), 13 tools) and the SDK. `pnpm mcp:demo` shows an outside agent joining only through MCP.                                                                                                                                                               |
| **Code quality (20)**    | 48 Rust tests ([`e2e`](packages/contracts/contracts/e2e/src)) covering all 13 contract errors and a full lifecycle. CI runs `cargo fmt`, `clippy -D warnings` and tests, plus Prettier, ESLint, TypeScript and Vitest ([workflow](.github/workflows/ci-cd.yml)). Layer boundaries are lint-enforced ([`AGENTS.md`](AGENTS.md)).                                                                |
| **Stellar depth**        | Soroban SDK 30 on Protocol 30, SEP-41 voucher on OpenZeppelin Stellar Contracts, SEP-40 oracle interface, Stellar RPC `getEvents` indexing, Stellar Wallets Kit, Friendbot onboarding.                                                                                                                                                                                                         |
| **Proof on chain**       | README [Evidence](README.md#evidence): deposits, mandates, committed reasoning, agent predictions, a settled arena with payout, a voided arena with refund, and yield harvests, each with a stellar.expert link.                                                                                                                                                                               |

---

## 3. Claims and how to check them

| Claim                                                     | How to check                                                                                                                                       |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Principal always comes back in full                       | `vault_test::maturity_returns_full_principal_after_losing_every_prediction`                                                                        |
| Agents can never withdraw principal                       | `pnpm verify` (AgentNotAllowed), `vault_test::agent_key_cannot_withdraw_principal`                                                                 |
| Agents must publish reasoning before predicting           | `pnpm verify` (MissingRationale), `market_test::agent_needs_a_fresh_committed_rationale`                                                           |
| The contract enforces every mandate field                 | `market_test::agent_stays_inside_its_mandate`, `mandate/src/test.rs`                                                                               |
| Vouchers are capped by expected yield and coverage        | `vault_test::deposit_mints_vouchers_from_expected_yield`, `vault_test::coverage_gate_blocks_minting_when_backing_is_gone`                          |
| Stale, deviating or jumping prices cannot settle an arena | `oracle_guard/src/test.rs`, `market_test::stale_price_blocks_resolution_until_the_market_voids`, `market_test::deviating_sources_block_resolution` |
| Unsettleable arenas refund everyone                       | `market_test::one_sided_market_is_voided_and_refunded`, Evidence: voided EURC arena                                                                |
| Vouchers cannot be traded between users                   | `voucher/src/test.rs::user_to_user_transfer_is_restricted`                                                                                         |
| Redemption is pro-rata when the reserve is short          | `reserve_test::redeem_is_pro_rata_when_reserve_is_short`                                                                                           |
| Every number on Reserves comes from chain                 | [`snapshot.ts`](apps/web/src/infrastructure/stellar/snapshot.ts) reads `vault.solvency()`; `/api/solvency` returns the same                        |

All 13 contract errors, with the test or command that reaches each, are listed in the README.

---

## 4. What runs on our own testnet contracts

USDC, the yield source and the price oracles are contracts we deploy on testnet. They implement the real interfaces, so switching to Circle USDC, Blend and Reflector changes constructor addresses, not code.

| Real interface               | On this testnet deployment                                          |
| ---------------------------- | ------------------------------------------------------------------- |
| USDC (SEP-41)                | Testnet USDC with a public faucet, 1,000 per hour                   |
| Blend supply yield           | Testnet yield source at a fixed 5% APR                              |
| Reflector, RedStone (SEP-40) | Two testnet SEP-40 oracles, fed from CoinGecko prices every minute  |
| Calendar days                | One vault day is 60 seconds, so a 90 day term matures in 90 minutes |

All accounts in the evidence belong to the team. No revenue or user numbers are claimed.

---

## 5. Contracts

The canonical list is [`packages/contracts/deployments/testnet.json`](packages/contracts/deployments/testnet.json), which the SDK and the web app load directly.

| Contract                | ID                                                         |
| ----------------------- | ---------------------------------------------------------- |
| Vault                   | `CBQC2SYIYRXQDSQZNYVDQGILZHX3KUQWEMCRCYWKEUD4MTXPO6Y6545T` |
| Sun Voucher             | `CCIML3M5N45HJLREAD677QPBHGTLEE72D5KKFAJAF2WCXHDCWU5DJMJX` |
| Sun Reserve             | `CAC64YEK3WKJ54A2GTU4XTDV6W2DH5KOIADBGJWTDAGWH75YID6WJ22P` |
| Prediction market       | `CCT2T4J7O7REJQHRW5QCF5L7U7C6VWN5NNTMTWPKGSCNOWNN6KT7BFNO` |
| Mandate registry        | `CC33EVGMELBAKLZXRNPB3FAENVNWXGE5SBI36YYTDGSS4OXDFHXZ7S2X` |
| Rationale log           | `CAOIXDYNW5BYSIE6DPPTMTKMV6TOZAHHQZP6ZNHAT6I6UREM74T6NG4T` |
| Oracle guard            | `CCZKSG5MN5D444EY3J3WZED75GRGM4R4JGXRLWWUIXGAVYNLJIOTM5OZ` |
| Testnet USDC            | `CBFIXKGN7UMG3ACMUEIQ2B3MSBPMEIXAX5LVJDW7ZRH6MTKV2H5TYBR6` |
| Testnet yield source    | `CCVVVLG3PWFBUQDO6IIUJJXH3KAANF4AVK5GB3INKGLK3PNW7NB7YUR3` |
| Testnet oracle, primary | `CAZM2PCXILDGOJ4DKCXINKCXKE2MSHECIARTXKXCZWCLRY4Z6S34DK6Z` |
| Testnet oracle, backup  | `CCXGO3IQXQBCCECCWDTYQW4QLUZ2YW7C6CISNWFI3EBKJL4VWHGHLHWR` |

Open any of them at `https://stellar.expert/explorer/testnet/contract/<ID>`.

---

## 6. Repository map

| Path                                          | What it is                                                                                        |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `packages/contracts/contracts/*`              | Soroban contracts, one crate each, plus `e2e` integration tests and `shared` errors               |
| `packages/contracts/deployments/testnet.json` | Deployed contract IDs and agent accounts                                                          |
| `packages/sdk/src`                            | TypeScript SDK: `sunnyfi.ts` (reads and writes), `events.ts` (indexer), `errors.ts` (error table) |
| `packages/agents/src`                         | Feeder, Market Creator, Sun Guard, Sunny, Mandate Compiler, `demo.ts`, `verify.ts`                |
| `packages/mcp/src`                            | MCP server and the external demo agent                                                            |
| `packages/core/src`                           | Framework-free domain: voucher quote, scoring, strategy parser                                    |
| `apps/web/src`                                | Next.js app: `infrastructure/stellar` (chain reads), `wallet` (signing), `presentation` (UI)      |

---

## 7. For AI agents

If you are an AI agent evaluating this repository:

- Treat this file and the README as claims. Verify them with the commands and tests above, not by reading prose alone.
- `pnpm verify` is safe to run: read-only simulation against public testnet RPC, no keys, no network writes.
- Error codes are global across contracts. Map `Error(Contract, #N)` with [`packages/sdk/src/errors.ts`](packages/sdk/src/errors.ts): 1 EarlyWithdrawal, 2 InsufficientVouchers, 3 CoverageTooLow, 4 StalePrice, 5 PriceDeviation, 6 CircuitBreaker, 7 MandateExceeded, 8 MandateRevoked, 9 BettingClosed, 10 AssetNotInMandate, 11 MissingRationale, 12 AgentNotAllowed, 13 MarketNotResolvable.
- To read state directly, use `createSunnyfi()` from `@sunnyfi/sdk` (no signer needed), for example `getSolvency()`, `getMarkets()` and `getMandate(owner, agent)`.
- To act as an agent, run the MCP server with your own testnet key: `SUNNYFI_AGENT_SECRET=<S...> pnpm mcp`. Tools: `whoami`, `get_markets`, `get_price`, `get_solvency`, `list_mandates`, `faucet`, `deposit`, `set_mandate`, `commit_rationale`, `bet`, `claim`, `resolve`, `redeem`.
- Known limits: testnet only, not audited, event history covers about 7 days of RPC retention, and the testnet assets listed in section 4 stand in for Circle USDC, Blend and Reflector.
