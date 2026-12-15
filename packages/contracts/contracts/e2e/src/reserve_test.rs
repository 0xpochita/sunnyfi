extern crate std;

use crate::world::{World, DAY};
use shared::Error;

#[test]
fn redeem_needs_a_matured_position() {
    let w = World::new();
    let (user, _) = w.depositor(1_000, 30);
    assert_eq!(w.reserve.try_redeem(&user, &1), Err(Ok(Error::NotMatured)));
}

#[test]
fn redeem_pays_one_to_one_when_reserve_covers_all_vouchers() {
    let w = World::new();
    let (user, id) = w.depositor(1_000, 90);
    w.warp(90 * DAY);
    w.vault.harvest();
    w.vault.withdraw(&user, &id);
    let vouchers = w.sv.balance(&user);
    assert_eq!(
        w.reserve.try_redeem(&user, &(vouchers + 1)),
        Err(Ok(Error::InsufficientVouchers))
    );
    assert_eq!(w.reserve.redeem(&user, &vouchers), vouchers);
    assert_eq!(w.usdc.balance(&user), 1_000 * crate::world::USDC + vouchers);
    assert_eq!(w.sv.total_supply(), 0);
}

#[test]
fn redeem_is_pro_rata_when_reserve_is_short() {
    let w = World::new();
    let (user, _) = w.depositor(1_000, 90);
    w.yield_source.set_apr(&100_000);
    w.warp(90 * DAY);
    let held = w.vault.harvest();
    let vouchers = w.sv.balance(&user);
    assert!(held < vouchers);
    assert_eq!(w.reserve.redeem(&user, &vouchers), held);
}
