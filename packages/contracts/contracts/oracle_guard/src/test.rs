extern crate std;

use super::*;
use mock_oracle::{MockOracle, MockOracleClient};
use soroban_sdk::{testutils::Address as _, vec};

const T: u64 = 36_000;
const XLM_14: i128 = 12_000_000_000_000;
const XLM_8: i128 = 12_000_000;

struct Setup {
    env: Env,
    guard: OracleGuardClient<'static>,
    primary: MockOracleClient<'static>,
    backup: MockOracleClient<'static>,
    xlm: Asset,
    symbol: Symbol,
}

fn oracle(env: &Env, admin: &Address, decimals: u32) -> MockOracleClient<'static> {
    let assets = vec![env, Symbol::new(env, "XLM")];
    let id = env.register(MockOracle, (admin, decimals, 300u32, assets));
    MockOracleClient::new(env, &id)
}

fn setup() -> Setup {
    let env = Env::default();
    env.mock_all_auths();
    let admin = Address::generate(&env);
    let primary = oracle(&env, &admin, 14);
    let backup = oracle(&env, &admin, 8);
    let config = GuardConfig {
        max_age: 600,
        max_deviation_bps: 200,
        breaker_bps: 1_500,
        breaker_window: 3_600,
    };
    let symbol = Symbol::new(&env, "XLM");
    let id = env.register(
        OracleGuard,
        (
            &admin,
            &primary.address,
            vec![&env, backup.address.clone()],
            config,
            vec![&env, symbol.clone()],
        ),
    );
    let xlm = Asset::Other(symbol.clone());
    Setup {
        guard: OracleGuardClient::new(&env, &id),
        primary,
        backup,
        xlm,
        symbol,
        env,
    }
}

#[test]
fn fresh_price_passes_and_uses_median() {
    let s = setup();
    s.primary.set_price(&s.xlm, &XLM_14, &T);
    s.backup.set_price(&s.xlm, &(XLM_8 + 120_000), &T);
    let guarded = s.guard.get_guarded_price(&s.symbol, &T);
    assert_eq!(guarded.price, XLM_14 + 60_000_000_000);
    assert_eq!(guarded.timestamp, T);
}

#[test]
fn stale_price_is_rejected() {
    let s = setup();
    s.primary.set_price(&s.xlm, &XLM_14, &(T - 900));
    assert_eq!(
        s.guard.try_get_guarded_price(&s.symbol, &T),
        Err(Ok(Error::StalePrice))
    );
}

#[test]
fn lastprice_fallback_within_max_age() {
    let s = setup();
    s.primary.set_price(&s.xlm, &XLM_14, &(T - 300));
    assert_eq!(s.guard.get_guarded_price(&s.symbol, &T).timestamp, T - 300);
}

#[test]
fn deviation_between_sources_is_rejected() {
    let s = setup();
    s.primary.set_price(&s.xlm, &XLM_14, &T);
    s.backup.set_price(&s.xlm, &(XLM_8 * 105 / 100), &T);
    assert_eq!(
        s.guard.try_get_guarded_price(&s.symbol, &T),
        Err(Ok(Error::PriceDeviation))
    );
}

#[test]
fn stale_backup_is_ignored() {
    let s = setup();
    s.primary.set_price(&s.xlm, &XLM_14, &T);
    s.backup.set_price(&s.xlm, &(XLM_8 * 2), &(T - 3_000));
    assert_eq!(s.guard.get_guarded_price(&s.symbol, &T).price, XLM_14);
}

#[test]
fn circuit_breaker_trips_on_fast_move() {
    let s = setup();
    s.primary.set_price(&s.xlm, &XLM_14, &(T - 3_600));
    s.primary.set_price(&s.xlm, &(XLM_14 * 120 / 100), &T);
    s.backup.set_price(&s.xlm, &(XLM_8 * 120 / 100), &T);
    assert_eq!(
        s.guard.try_get_guarded_price(&s.symbol, &T),
        Err(Ok(Error::CircuitBreaker))
    );
}

#[test]
fn unknown_asset_has_no_price() {
    let s = setup();
    let btc = Symbol::new(&s.env, "BTC");
    assert!(!s.guard.is_supported(&btc));
    assert_eq!(
        s.guard.try_get_guarded_price(&btc, &T),
        Err(Ok(Error::NoPrice))
    );
}
