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

#[test]
fn commit_requires_agent_auth() {
    let (env, log, _) = setup();
    let agent = Address::generate(&env);
    let hash = BytesN::from_array(&env, &[7; 32]);
    log.commit(&agent, &hash);
    assert_eq!(env.auths()[0].0, agent);
    assert!(log.is_committed(&agent, &hash));
}

#[test]
fn consume_works_once() {
    let (env, log, market) = setup();
    let agent = Address::generate(&env);
    let hash = BytesN::from_array(&env, &[1; 32]);
    log.commit(&agent, &hash);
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
    let hash = BytesN::from_array(&env, &[2; 32]);
    log.commit(&other, &hash);
    assert_eq!(
        log.try_consume(&agent, &hash),
        Err(Ok(Error::MissingRationale))
    );
}
