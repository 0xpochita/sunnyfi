extern crate std;

use super::*;
use soroban_sdk::testutils::Address as _;

fn setup() -> (Env, RationaleLogClient<'static>, Address) {
    let env = Env::default();
    env.mock_all_auths();
    let admin = Address::generate(&env);
    let market = Address::generate(&env);
    let id = env.register(RationaleLog, (&admin,));
    let log = RationaleLogClient::new(&env, &id);
    log.link_market(&market);
    (env, log, market)
}

fn text(env: &Env, value: &str) -> String {
    String::from_str(env, value)
}

#[test]
fn commit_hashes_the_text_on_chain() {
    let (env, log, _) = setup();
    let agent = Address::generate(&env);
    let reasoning = text(&env, "XLM held above the strike for an hour.");
    let hash = log.commit(&agent, &reasoning);
    assert_eq!(env.auths()[0].0, agent);
    let expected: BytesN<32> = env.crypto().sha256(&reasoning.to_bytes()).into();
    assert_eq!(hash, expected);
    assert!(log.is_committed(&agent, &hash));
    assert_eq!(
        log.try_commit(&agent, &text(&env, "")),
        Err(Ok(Error::InvalidRationale))
    );
}

#[test]
fn consume_works_once() {
    let (env, log, market) = setup();
    let agent = Address::generate(&env);
    let hash = log.commit(&agent, &text(&env, "BTC momentum is fading."));
    log.consume(&agent, &hash);
    assert_eq!(env.auths()[0].0, market);
    assert_eq!(
        log.try_consume(&agent, &hash),
        Err(Ok(Error::MissingRationale))
    );
}

#[test]
fn rationale_of_another_agent_is_missing() {
    let (env, log, _) = setup();
    let agent = Address::generate(&env);
    let other = Address::generate(&env);
    let hash = log.commit(&other, &text(&env, "Not mine."));
    assert_eq!(
        log.try_consume(&agent, &hash),
        Err(Ok(Error::MissingRationale))
    );
}
