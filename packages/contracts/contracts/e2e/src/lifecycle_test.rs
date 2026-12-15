extern crate std;

use crate::world::{World, DAY, USDC};
use market::Status;
use shared::Side;
use soroban_sdk::{testutils::Address as _, Address};

#[test]
fn saver_agent_market_and_maturity_end_to_end() {
    let w = World::new();
    let (saver, position) = w.depositor(1_000, 90);
    let (rival, _) = w.depositor(1_000, 90);
    let autopilot = Address::generate(&w.env);
    w.mandate
        .set(&saver, &autopilot, &w.mandate(2 * USDC, 5 * USDC));

    let market_id = w.propose_xlm(12_100_000_000_000, 2 * 3_600);
    w.rationale.commit(&autopilot, &w.hash(42));
    w.market.predict_for(
        &autopilot,
        &saver,
        &market_id,
        &Side::Yes,
        &(2 * USDC),
        &w.hash(42),
    );
    w.market.predict(&rival, &market_id, &Side::No, &(2 * USDC));

    w.warp(2 * 3_600 + 60);
    w.set_price("XLM", 12_400_000_000_000, w.now() - 60);
    assert_eq!(w.market.resolve(&market_id), Status::Resolved(Side::Yes));
    let won = w.market.claim(&market_id, &saver);
    assert_eq!(won, 4 * USDC - 2 * USDC * 200 / 10_000);

    w.warp(90 * DAY);
    w.vault.harvest();
    assert_eq!(w.vault.withdraw(&saver, &position), 1_000 * USDC);
    let vouchers = w.sv.balance(&saver);
    let paid = w.reserve.redeem(&saver, &vouchers);
    assert!(paid > 0);
    assert_eq!(w.usdc.balance(&saver), 1_000 * USDC + paid);
    assert!(w.vault.solvency().coverage_bps >= 11_000);
}
