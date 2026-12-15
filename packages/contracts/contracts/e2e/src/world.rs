extern crate std;

use mandate::{MandateRegistry, MandateRegistryClient};
use market::{MarketConfig, PredictionMarket, PredictionMarketClient};
use mock_oracle::{MockOracle, MockOracleClient};
use mock_usdc::{MockUsdc, MockUsdcClient};
use mock_yield::{MockYield, MockYieldClient};
use oracle_guard::{GuardConfig, OracleGuard, OracleGuardClient};
use rationale::{RationaleLog, RationaleLogClient};
use reserve::{Reserve, ReserveClient};
use shared::{Asset, Mandate};
use soroban_sdk::{
    testutils::{Address as _, Ledger as _},
    vec, Address, BytesN, Env, Symbol,
};
use vault::{Vault, VaultClient};
use voucher::{SunVoucher, SunVoucherClient};

pub const T0: u64 = 1_800_000;
pub const DAY: u64 = 86_400;
pub const USDC: i128 = 10_000_000;
pub const XLM_PRICE: i128 = 12_000_000_000_000;
pub const APR_FIVE_PERCENT: i128 = 500_000;

pub struct World {
    pub env: Env,
    pub admin: Address,
    pub keeper: Address,
    pub usdc: MockUsdcClient<'static>,
    pub sv: SunVoucherClient<'static>,
    pub yield_source: MockYieldClient<'static>,
    pub vault: VaultClient<'static>,
    pub reserve: ReserveClient<'static>,
    pub mandate: MandateRegistryClient<'static>,
    pub rationale: RationaleLogClient<'static>,
    pub primary: MockOracleClient<'static>,
    pub backup: MockOracleClient<'static>,
    pub market: PredictionMarketClient<'static>,
}

pub fn market_config() -> MarketConfig {
    MarketConfig {
        min_duration: 600,
        max_duration: 14 * DAY,
        close_before: 300,
        resolve_delay: 60,
        void_after: 1_800,
        strike_band_bps: 2_000,
        max_open: 10,
        bond: 0,
        fee_bps: 200,
    }
}

impl World {
    pub fn new() -> Self {
        let env = Env::default();
        env.mock_all_auths();
        env.ledger().set_timestamp(T0);
        let admin = Address::generate(&env);
        let keeper = Address::generate(&env);
        let assets = vec![&env, Symbol::new(&env, "XLM"), Symbol::new(&env, "BTC")];

        let usdc = MockUsdcClient::new(&env, &env.register(MockUsdc, (&admin,)));
        let sv = SunVoucherClient::new(&env, &env.register(SunVoucher, (&admin,)));
        let yield_source = MockYieldClient::new(
            &env,
            &env.register(MockYield, (&admin, &usdc.address, APR_FIVE_PERCENT, DAY)),
        );
        usdc.set_minter(&yield_source.address);
        let vault = VaultClient::new(
            &env,
            &env.register(
                Vault,
                (
                    &admin,
                    &usdc.address,
                    &sv.address,
                    &yield_source.address,
                    DAY,
                    1_500_000i128,
                ),
            ),
        );
        yield_source.set_vault(&vault.address);
        let reserve = ReserveClient::new(
            &env,
            &env.register(Reserve, (&usdc.address, &sv.address, &vault.address)),
        );
        let mandate =
            MandateRegistryClient::new(&env, &env.register(MandateRegistry, (&admin, &sv.address)));
        let rationale = RationaleLogClient::new(&env, &env.register(RationaleLog, (&admin,)));
        let primary = MockOracleClient::new(
            &env,
            &env.register(MockOracle, (&admin, 14u32, 300u32, assets.clone())),
        );
        let backup = MockOracleClient::new(
            &env,
            &env.register(MockOracle, (&admin, 8u32, 300u32, assets.clone())),
        );
        let guard_config = GuardConfig {
            max_age: 600,
            max_deviation_bps: 200,
            breaker_bps: 1_500,
            breaker_window: 3_600,
        };
        let guard = OracleGuardClient::new(
            &env,
            &env.register(
                OracleGuard,
                (
                    &admin,
                    &primary.address,
                    vec![&env, backup.address.clone()],
                    guard_config,
                    assets,
                ),
            ),
        );
        let market = PredictionMarketClient::new(
            &env,
            &env.register(
                PredictionMarket,
                (
                    &admin,
                    &sv.address,
                    &mandate.address,
                    &rationale.address,
                    &guard.address,
                    &keeper,
                    market_config(),
                ),
            ),
        );
        sv.link(&vault.address, &market.address, &reserve.address, &keeper);
        vault.link(&reserve.address, &mandate.address);
        mandate.link_market(&market.address);
        rationale.link_market(&market.address);

        let world = World {
            env,
            admin,
            keeper,
            usdc,
            sv,
            yield_source,
            vault,
            reserve,
            mandate,
            rationale,
            primary,
            backup,
            market,
        };
        world.set_price("XLM", XLM_PRICE, T0 - 3_600);
        world.set_price("XLM", XLM_PRICE, T0);
        world
    }

    pub fn now(&self) -> u64 {
        self.env.ledger().timestamp()
    }

    pub fn warp(&self, seconds: u64) {
        self.env.ledger().set_timestamp(self.now() + seconds);
    }

    pub fn symbol(&self, name: &str) -> Symbol {
        Symbol::new(&self.env, name)
    }

    pub fn set_price(&self, asset: &str, price_14: i128, at: u64) {
        let feed = Asset::Other(self.symbol(asset));
        self.primary.set_price(&feed, &price_14, &at);
        self.backup.set_price(&feed, &(price_14 / 1_000_000), &at);
    }

    pub fn saver(&self, usdc: i128) -> Address {
        let user = Address::generate(&self.env);
        self.usdc.faucet(&user);
        let extra = usdc * USDC - mock_usdc::FAUCET_AMOUNT;
        if extra > 0 {
            self.usdc.set_minter(&self.admin);
            self.usdc.mint(&user, &extra);
            self.usdc.set_minter(&self.yield_source.address);
        }
        user
    }

    pub fn depositor(&self, usdc: i128, term_days: u32) -> (Address, u64) {
        let user = self.saver(usdc);
        let id = self.vault.deposit(&user, &(usdc * USDC), &term_days);
        (user, id)
    }

    pub fn propose_xlm(&self, strike: i128, duration: u64) -> u64 {
        let creator = Address::generate(&self.env);
        self.market.propose(
            &creator,
            &self.symbol("XLM"),
            &strike,
            &(self.now() + duration),
        )
    }

    pub fn mandate(&self, max_per_market: i128, max_per_day: i128) -> Mandate {
        Mandate {
            assets: vec![&self.env, self.symbol("XLM")],
            max_per_market,
            max_per_day,
            max_open_markets: 3,
            min_seconds_to_expiry: 600,
            expires_at: self.now() + 30 * DAY,
        }
    }

    pub fn reason(&self, agent: &Address, seed: u8) -> BytesN<32> {
        let text = std::format!("Reasoning number {seed} for this prediction.");
        self.rationale
            .commit(agent, &soroban_sdk::String::from_str(&self.env, &text))
    }
}
