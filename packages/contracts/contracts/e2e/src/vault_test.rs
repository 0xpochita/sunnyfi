extern crate std;

use crate::world::{World, DAY, USDC};
use shared::{Error, Side};
use soroban_sdk::{testutils::Address as _, Address};

#[test]
fn deposit_mints_vouchers_from_expected_yield() {
    let w = World::new();
    let (user, id) = w.depositor(1_000, 90);
    let position = w.vault.position(&id).unwrap();
    assert_eq!(position.expected_yield, 123_287_671);
    assert_eq!(position.vouchers, 98_630_136);
    assert_eq!(w.sv.balance(&user), 98_630_136);
    assert_eq!(w.usdc.balance(&user), 0);
    assert_eq!(position.matures_at, w.now() + 90 * DAY);
}

#[test]
fn deposit_rejects_bad_term_and_dust() {
    let w = World::new();
    let user = w.saver(1_000);
    assert_eq!(
        w.vault.try_deposit(&user, &(100 * USDC), &60),
        Err(Ok(Error::InvalidTerm))
    );
    assert_eq!(
        w.vault.try_deposit(&user, &1_000, &30),
        Err(Ok(Error::InvalidAmount))
    );
}

#[test]
fn early_withdrawal_is_rejected() {
    let w = World::new();
    let (user, id) = w.depositor(1_000, 30);
    w.warp(29 * DAY);
    assert_eq!(
        w.vault.try_withdraw(&user, &id),
        Err(Ok(Error::EarlyWithdrawal))
    );
}

#[test]
fn agent_key_cannot_withdraw_principal() {
    let w = World::new();
    let (user, id) = w.depositor(1_000, 90);
    let agent = Address::generate(&w.env);
    w.mandate.set(&user, &agent, &w.mandate(2 * USDC, 5 * USDC));
    w.warp(91 * DAY);
    assert_eq!(
        w.vault.try_withdraw(&agent, &id),
        Err(Ok(Error::AgentNotAllowed))
    );
    let stranger = Address::generate(&w.env);
    assert_eq!(
        w.vault.try_withdraw(&stranger, &id),
        Err(Ok(Error::Unauthorized))
    );
}

#[test]
fn maturity_returns_full_principal_after_losing_every_prediction() {
    let w = World::new();
    let (user, id) = w.depositor(1_000, 30);
    let rival = w.depositor(1_000, 30).0;
    let market_id = w.propose_xlm(12_100_000_000_000, 3_600);
    let all_in = w.sv.balance(&user);
    w.market.predict(&user, &market_id, &Side::Yes, &all_in);
    w.market.predict(&rival, &market_id, &Side::No, &USDC);
    w.warp(3_660);
    w.set_price("XLM", 11_900_000_000_000, w.now() - 60);
    w.market.resolve(&market_id);
    assert_eq!(w.sv.balance(&user), 0);
    w.warp(30 * DAY);
    assert_eq!(w.vault.withdraw(&user, &id), 1_000 * USDC);
    assert_eq!(w.usdc.balance(&user), 1_000 * USDC);
}

#[test]
fn harvest_moves_only_interest_to_reserve() {
    let w = World::new();
    w.depositor(1_000, 90);
    w.warp(90 * DAY);
    let interest = w.vault.harvest();
    assert!(interest > 123_000_000 && interest < 124_000_000);
    assert_eq!(w.reserve.balance(), interest);
    assert_eq!(w.yield_source.balance(), 1_000 * USDC);
    assert_eq!(w.vault.harvest(), 0);
}

#[test]
fn coverage_gate_blocks_minting_when_backing_is_gone() {
    let w = World::new();
    let (user, id) = w.depositor(1_000, 30);
    w.warp(30 * DAY);
    w.vault.withdraw(&user, &id);
    let late = w.saver(1_000);
    assert_eq!(
        w.vault.try_deposit(&late, &(100 * USDC), &30),
        Err(Ok(Error::CoverageTooLow))
    );
    w.vault.harvest();
    w.vault.deposit(&late, &(100 * USDC), &30);
}

#[test]
fn solvency_reports_principal_reserve_and_coverage() {
    let w = World::new();
    w.depositor(1_000, 90);
    let report = w.vault.solvency();
    assert_eq!(report.principal, 1_000 * USDC);
    assert_eq!(report.outstanding, 98_630_136);
    assert_eq!(report.projected, 123_287_671);
    assert_eq!(report.coverage_bps, 12_500);
}
