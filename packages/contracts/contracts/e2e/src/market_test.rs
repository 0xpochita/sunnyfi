extern crate std;

use crate::world::{World, USDC, XLM_PRICE};
use market::Status;
use shared::{Error, Side};
use soroban_sdk::{testutils::Address as _, Address};

const STRIKE: i128 = 12_100_000_000_000;

#[test]
fn propose_rejects_markets_the_oracle_cannot_settle() {
    let w = World::new();
    let creator = Address::generate(&w.env);
    let xlm = w.symbol("XLM");
    let later = w.now() + 3_600;
    let far_strike = XLM_PRICE * 150 / 100;
    assert_eq!(
        w.market.try_propose(&creator, &xlm, &far_strike, &later),
        Err(Ok(Error::MarketNotResolvable))
    );
    assert_eq!(
        w.market
            .try_propose(&creator, &xlm, &STRIKE, &(w.now() + 60)),
        Err(Ok(Error::MarketNotResolvable))
    );
    assert_eq!(
        w.market
            .try_propose(&creator, &w.symbol("DOGE"), &STRIKE, &later),
        Err(Ok(Error::MarketNotResolvable))
    );
    assert_eq!(
        w.market
            .try_propose(&creator, &w.symbol("BTC"), &STRIKE, &later),
        Err(Ok(Error::MarketNotResolvable))
    );
    assert_eq!(w.market.propose(&creator, &xlm, &STRIKE, &later), 1);
    assert_eq!(w.market.open_markets(), 1);
}

#[test]
fn predictions_close_before_expiry() {
    let w = World::new();
    let (user, _) = w.depositor(1_000, 30);
    let id = w.propose_xlm(STRIKE, 3_600);
    w.warp(3_600 - 300);
    assert_eq!(
        w.market.try_predict(&user, &id, &Side::Yes, &USDC),
        Err(Ok(Error::BettingClosed))
    );
}

#[test]
fn predicting_needs_enough_vouchers() {
    let w = World::new();
    let id = w.propose_xlm(STRIKE, 3_600);
    let broke = Address::generate(&w.env);
    assert_eq!(
        w.market.try_predict(&broke, &id, &Side::Yes, &USDC),
        Err(Ok(Error::InsufficientVouchers))
    );
}

#[test]
fn agent_needs_a_fresh_committed_rationale() {
    let w = World::new();
    let (owner, _) = w.depositor(1_000, 90);
    let agent = Address::generate(&w.env);
    w.mandate
        .set(&owner, &agent, &w.mandate(2 * USDC, 5 * USDC));
    let id = w.propose_xlm(STRIKE, 3_600);
    let unknown = soroban_sdk::BytesN::from_array(&w.env, &[9; 32]);
    assert_eq!(
        w.market
            .try_predict_for(&agent, &owner, &id, &Side::No, &USDC, &unknown),
        Err(Ok(Error::MissingRationale))
    );
    let hash = w.reason(&agent, 9);
    w.market
        .predict_for(&agent, &owner, &id, &Side::No, &USDC, &hash);
    assert_eq!(w.market.stake(&id, &owner).no, USDC);
    assert_eq!(
        w.market
            .try_predict_for(&agent, &owner, &id, &Side::No, &USDC, &hash),
        Err(Ok(Error::MissingRationale))
    );
}

#[test]
fn agent_stays_inside_its_mandate() {
    let w = World::new();
    let (owner, _) = w.depositor(1_000, 90);
    let agent = Address::generate(&w.env);
    w.mandate
        .set(&owner, &agent, &w.mandate(2 * USDC, 5 * USDC));
    let xlm_market = w.propose_xlm(STRIKE, 3_600);
    let hash_1 = w.reason(&agent, 1);
    assert_eq!(
        w.market.try_predict_for(
            &agent,
            &owner,
            &xlm_market,
            &Side::Yes,
            &(3 * USDC),
            &hash_1
        ),
        Err(Ok(Error::MandateExceeded))
    );

    w.set_price("BTC", 4_500_000_000_000_000_000, w.now());
    let creator = Address::generate(&w.env);
    let btc_market = w.market.propose(
        &creator,
        &w.symbol("BTC"),
        &4_500_000_000_000_000_000,
        &(w.now() + 3_600),
    );
    let hash_2 = w.reason(&agent, 2);
    assert_eq!(
        w.market
            .try_predict_for(&agent, &owner, &btc_market, &Side::Yes, &USDC, &hash_2),
        Err(Ok(Error::AssetNotInMandate))
    );

    w.mandate.revoke(&owner, &agent);
    let hash_3 = w.reason(&agent, 3);
    assert_eq!(
        w.market
            .try_predict_for(&agent, &owner, &xlm_market, &Side::Yes, &USDC, &hash_3),
        Err(Ok(Error::MandateRevoked))
    );
}

#[test]
fn winners_split_the_losing_pool_after_the_fee() {
    let w = World::new();
    let (alice, _) = w.depositor(1_000, 90);
    let (bob, _) = w.depositor(1_000, 90);
    let id = w.propose_xlm(STRIKE, 3_600);
    w.market.predict(&alice, &id, &Side::Yes, &(5 * USDC));
    w.market.predict(&bob, &id, &Side::No, &(3 * USDC));
    let supply = w.sv.total_supply();
    w.warp(3_660);
    w.set_price("XLM", 12_200_000_000_000, w.now() - 60);
    assert_eq!(w.market.resolve(&id), Status::Resolved(Side::Yes));
    let fee = 3 * USDC * 200 / 10_000;
    assert_eq!(w.sv.total_supply(), supply - fee);
    assert_eq!(w.market.claim(&id, &alice), 8 * USDC - fee);
    assert_eq!(
        w.market.try_claim(&id, &bob),
        Err(Ok(Error::NothingToClaim))
    );
    assert_eq!(w.market.open_markets(), 0);
}

#[test]
fn stale_price_blocks_resolution_until_the_market_voids() {
    let w = World::new();
    let (alice, _) = w.depositor(1_000, 30);
    let (bob, _) = w.depositor(1_000, 30);
    let id = w.propose_xlm(STRIKE, 3_600);
    w.market.predict(&alice, &id, &Side::Yes, &USDC);
    w.market.predict(&bob, &id, &Side::No, &USDC);
    w.warp(3_660);
    assert_eq!(w.market.try_resolve(&id), Err(Ok(Error::StalePrice)));
    w.warp(1_800);
    assert_eq!(w.market.resolve(&id), Status::Void);
    assert_eq!(w.market.claim(&id, &alice), USDC);
}

#[test]
fn one_sided_market_is_voided_and_refunded() {
    let w = World::new();
    let (alice, _) = w.depositor(1_000, 30);
    let id = w.propose_xlm(STRIKE, 3_600);
    let before = w.sv.balance(&alice);
    w.market.predict(&alice, &id, &Side::Yes, &(2 * USDC));
    assert_eq!(w.market.try_resolve(&id), Err(Ok(Error::TooEarly)));
    w.warp(3_660);
    assert_eq!(w.market.resolve(&id), Status::Void);
    w.market.claim(&id, &alice);
    assert_eq!(w.sv.balance(&alice), before);
}

#[test]
fn keeper_pause_stops_new_predictions() {
    let w = World::new();
    let (alice, _) = w.depositor(1_000, 30);
    let id = w.propose_xlm(STRIKE, 3_600);
    let stranger = Address::generate(&w.env);
    assert_eq!(
        w.market.try_pause_new(&stranger),
        Err(Ok(Error::Unauthorized))
    );
    w.market.pause_new(&w.keeper);
    assert_eq!(
        w.market.try_predict(&alice, &id, &Side::Yes, &USDC),
        Err(Ok(Error::Paused))
    );
    w.market.unpause();
    w.market.predict(&alice, &id, &Side::Yes, &USDC);
}

#[test]
fn deviating_sources_block_resolution() {
    let w = World::new();
    let (alice, _) = w.depositor(1_000, 30);
    let (bob, _) = w.depositor(1_000, 30);
    let id = w.propose_xlm(STRIKE, 3_600);
    w.market.predict(&alice, &id, &Side::Yes, &USDC);
    w.market.predict(&bob, &id, &Side::No, &USDC);
    w.warp(3_660);
    let at = w.now() - 60;
    w.set_price("XLM", XLM_PRICE, at);
    w.backup
        .set_price(&shared::Asset::Other(w.symbol("XLM")), &13_000_000, &at);
    assert_eq!(w.market.try_resolve(&id), Err(Ok(Error::PriceDeviation)));
}
