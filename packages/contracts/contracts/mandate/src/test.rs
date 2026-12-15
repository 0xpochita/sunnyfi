extern crate std;

use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger as _},
    vec,
};
use voucher::{SunVoucher, SunVoucherClient};

const NOW: u64 = 100_000;

struct Setup {
    env: Env,
    registry: MandateRegistryClient<'static>,
    owner: Address,
    agent: Address,
    xlm: Symbol,
}

fn mandate(env: &Env, max_per_market: i128, max_per_day: i128) -> Mandate {
    Mandate {
        assets: vec![env, Symbol::new(env, "XLM"), Symbol::new(env, "BTC")],
        max_per_market,
        max_per_day,
        max_open_markets: 2,
        min_seconds_to_expiry: 600,
        expires_at: NOW + 30 * DAY_SECONDS,
    }
}

fn setup() -> Setup {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(NOW);
    let admin = Address::generate(&env);
    let vault = Address::generate(&env);
    let market = Address::generate(&env);
    let sv_id = env.register(SunVoucher, (&admin,));
    let sv = SunVoucherClient::new(&env, &sv_id);
    sv.link(
        &vault,
        &market,
        &Address::generate(&env),
        &Address::generate(&env),
    );
    let owner = Address::generate(&env);
    sv.mint(&owner, &100);
    let id = env.register(MandateRegistry, (&admin, &sv_id));
    let registry = MandateRegistryClient::new(&env, &id);
    registry.link_market(&market);
    let agent = Address::generate(&env);
    registry.set(&owner, &agent, &mandate(&env, 20, 50));
    let xlm = Symbol::new(&env, "XLM");
    Setup {
        env,
        registry,
        owner,
        agent,
        xlm,
    }
}

#[test]
fn set_validates_caps_against_balance() {
    let s = setup();
    let bad = mandate(&s.env, 20, 500);
    assert_eq!(
        s.registry.try_set(&s.owner, &s.agent, &bad),
        Err(Ok(Error::InvalidMandate))
    );
    assert!(s.registry.is_agent(&s.owner, &s.agent));
    assert_eq!(s.registry.agents(&s.owner).len(), 1);
}

#[test]
fn per_market_cap_is_enforced() {
    let s = setup();
    let expiry = NOW + 3_600;
    s.registry
        .check_and_record(&s.owner, &s.agent, &s.xlm, &1, &15, &expiry);
    assert_eq!(
        s.registry
            .try_check_and_record(&s.owner, &s.agent, &s.xlm, &1, &10, &expiry),
        Err(Ok(Error::MandateExceeded))
    );
}

#[test]
fn per_day_cap_and_open_markets_are_enforced() {
    let s = setup();
    let expiry = NOW + 3_600;
    s.registry
        .check_and_record(&s.owner, &s.agent, &s.xlm, &1, &20, &expiry);
    s.registry
        .check_and_record(&s.owner, &s.agent, &s.xlm, &2, &20, &expiry);
    assert_eq!(
        s.registry
            .try_check_and_record(&s.owner, &s.agent, &s.xlm, &3, &5, &expiry),
        Err(Ok(Error::MandateExceeded))
    );
    s.env.ledger().set_timestamp(NOW + DAY_SECONDS);
    s.registry.check_and_record(
        &s.owner,
        &s.agent,
        &s.xlm,
        &3,
        &5,
        &(NOW + DAY_SECONDS + 3_600),
    );
}

#[test]
fn asset_outside_mandate_is_rejected() {
    let s = setup();
    let eurc = Symbol::new(&s.env, "EURC");
    assert_eq!(
        s.registry
            .try_check_and_record(&s.owner, &s.agent, &eurc, &1, &1, &(NOW + 3_600)),
        Err(Ok(Error::AssetNotInMandate))
    );
}

#[test]
fn revoke_takes_effect_immediately() {
    let s = setup();
    s.registry.revoke(&s.owner, &s.agent);
    assert_eq!(s.env.auths()[0].0, s.owner);
    assert_eq!(
        s.registry
            .try_check_and_record(&s.owner, &s.agent, &s.xlm, &1, &1, &(NOW + 3_600)),
        Err(Ok(Error::MandateRevoked))
    );
}

#[test]
fn expiry_too_close_counts_as_exceeded() {
    let s = setup();
    assert_eq!(
        s.registry
            .try_check_and_record(&s.owner, &s.agent, &s.xlm, &1, &1, &(NOW + 300)),
        Err(Ok(Error::MandateExceeded))
    );
}
