extern crate std;

use super::*;
use soroban_sdk::testutils::{Address as _, Ledger as _};

fn setup() -> (Env, MockUsdcClient<'static>, Address) {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(10_000);
    let admin = Address::generate(&env);
    let id = env.register(MockUsdc, (&admin,));
    (env.clone(), MockUsdcClient::new(&env, &id), admin)
}

#[test]
fn faucet_pays_once_per_cooldown() {
    let (env, usdc, _) = setup();
    let user = Address::generate(&env);
    assert_eq!(usdc.faucet(&user), FAUCET_AMOUNT);
    assert_eq!(usdc.balance(&user), FAUCET_AMOUNT);
    assert_eq!(usdc.try_faucet(&user), Err(Ok(Error::FaucetCooldown)));
    env.ledger().set_timestamp(10_000 + FAUCET_COOLDOWN);
    usdc.faucet(&user);
    assert_eq!(usdc.balance(&user), 2 * FAUCET_AMOUNT);
    assert_eq!(usdc.decimals(), 7);
}

#[test]
fn only_minter_mints() {
    let (env, usdc, admin) = setup();
    let minter = Address::generate(&env);
    let user = Address::generate(&env);
    usdc.set_minter(&minter);
    usdc.mint(&user, &5);
    let auths = env.auths();
    assert_eq!(auths[0].0, minter);
    assert_ne!(auths[0].0, admin);
    assert_eq!(usdc.total_supply(), 5);
    assert_eq!(usdc.try_mint(&user, &0), Err(Ok(Error::InvalidAmount)));
}
