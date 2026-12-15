extern crate std;

use super::*;
use soroban_sdk::testutils::Address as _;

struct Setup {
    env: Env,
    sv: SunVoucherClient<'static>,
    vault: Address,
    market: Address,
    guard: Address,
}

fn setup() -> Setup {
    let env = Env::default();
    env.mock_all_auths();
    let admin = Address::generate(&env);
    let vault = Address::generate(&env);
    let market = Address::generate(&env);
    let reserve = Address::generate(&env);
    let guard = Address::generate(&env);
    let id = env.register(SunVoucher, (&admin,));
    let sv = SunVoucherClient::new(&env, &id);
    sv.link(&vault, &market, &reserve, &guard);
    Setup {
        env,
        sv,
        vault,
        market,
        guard,
    }
}

#[test]
fn only_vault_mints() {
    let s = setup();
    let user = Address::generate(&s.env);
    s.sv.mint(&user, &100);
    assert_eq!(s.env.auths()[0].0, s.vault);
    assert_eq!(s.sv.balance(&user), 100);
    assert_eq!(s.sv.total_supply(), 100);
    assert_eq!(s.sv.symbol(), String::from_str(&s.env, "SV"));
}

#[test]
fn user_to_user_transfer_is_restricted() {
    let s = setup();
    let alice = Address::generate(&s.env);
    let bob = Address::generate(&s.env);
    s.sv.mint(&alice, &100);
    assert!(s.sv.try_transfer(&alice, &bob, &10).is_err());
    s.sv.transfer(&alice, &s.market, &10);
    assert_eq!(s.sv.balance(&s.market), 10);
}

#[test]
fn burn_reduces_supply() {
    let s = setup();
    let alice = Address::generate(&s.env);
    s.sv.mint(&alice, &100);
    s.sv.burn(&alice, &40);
    assert_eq!(s.sv.total_supply(), 60);
}

#[test]
fn pause_blocks_minting_only() {
    let s = setup();
    let alice = Address::generate(&s.env);
    s.sv.mint(&alice, &100);
    s.sv.pause(&s.guard);
    assert_eq!(s.sv.try_mint(&alice, &1), Err(Ok(Error::Paused)));
    s.sv.burn(&alice, &1);
    s.sv.transfer(&alice, &s.market, &1);
}

#[test]
fn pull_moves_to_market_and_checks_balance() {
    let s = setup();
    let alice = Address::generate(&s.env);
    s.sv.mint(&alice, &5);
    s.sv.pull(&alice, &3);
    assert_eq!(s.env.auths()[0].0, s.market);
    assert_eq!(s.sv.balance(&s.market), 3);
    assert_eq!(
        s.sv.try_pull(&alice, &3),
        Err(Ok(Error::InsufficientVouchers))
    );
}
