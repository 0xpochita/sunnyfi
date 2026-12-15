extern crate std;

use super::*;
use soroban_sdk::{testutils::Address as _, vec};

fn setup() -> (Env, MockOracleClient<'static>, Asset) {
    let env = Env::default();
    env.mock_all_auths();
    let admin = Address::generate(&env);
    let assets = vec![&env, Symbol::new(&env, "XLM")];
    let id = env.register(MockOracle, (&admin, 14u32, 300u32, assets));
    let xlm = Asset::Other(Symbol::new(&env, "XLM"));
    (env.clone(), MockOracleClient::new(&env, &id), xlm)
}

#[test]
fn price_returns_slot_at_or_before_timestamp() {
    let (_, oracle, xlm) = setup();
    oracle.set_price(&xlm, &100, &3_000);
    oracle.set_price(&xlm, &110, &3_310);
    assert_eq!(
        oracle.price(&xlm, &3_299),
        Some(PriceData {
            price: 100,
            timestamp: 3_000
        })
    );
    assert_eq!(
        oracle.price(&xlm, &3_599),
        Some(PriceData {
            price: 110,
            timestamp: 3_300
        })
    );
    assert_eq!(oracle.price(&xlm, &3_600), None);
    assert_eq!(oracle.prices(&xlm, &5).map(|list| list.len()), Some(2));
}

#[test]
fn lastprice_keeps_newest_slot() {
    let (_, oracle, xlm) = setup();
    oracle.set_price(&xlm, &110, &3_300);
    oracle.set_price(&xlm, &90, &3_000);
    assert_eq!(
        oracle.lastprice(&xlm),
        Some(PriceData {
            price: 110,
            timestamp: 3_300
        })
    );
    assert_eq!(oracle.decimals(), 14);
}

#[test]
fn set_prices_writes_a_batch() {
    let (env, oracle, xlm) = setup();
    let assets = vec![&env, Symbol::new(&env, "XLM"), Symbol::new(&env, "BTC")];
    oracle.set_prices(&assets, &vec![&env, 120, 450], &3_000);
    assert_eq!(oracle.lastprice(&xlm).map(|data| data.price), Some(120));
    let btc = Asset::Other(Symbol::new(&env, "BTC"));
    assert_eq!(oracle.price(&btc, &3_100).map(|data| data.price), Some(450));
}
