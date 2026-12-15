#![no_std]

use shared::{bump_instance, bump_persistent, Error};
use soroban_sdk::{
    contract, contractevent, contractimpl, contracttype, Address, BytesN, Env, String,
};

pub const MAX_RATIONALE_BYTES: u32 = 1_000;

#[contracttype]
#[derive(Clone)]
enum Key {
    Admin,
    Market,
    Commit(Address, BytesN<32>),
}

#[contractevent]
pub struct Committed {
    #[topic]
    pub agent: Address,
    pub hash: BytesN<32>,
    pub text: String,
}

#[contractevent]
pub struct Consumed {
    #[topic]
    pub agent: Address,
    pub hash: BytesN<32>,
}

fn instance_address(env: &Env, key: Key) -> Result<Address, Error> {
    env.storage().instance().get(&key).ok_or(Error::NotLinked)
}

#[contract]
pub struct RationaleLog;

#[contractimpl]
impl RationaleLog {
    pub fn __constructor(env: &Env, admin: Address) {
        env.storage().instance().set(&Key::Admin, &admin);
    }

    pub fn link_market(env: &Env, market: Address) -> Result<(), Error> {
        instance_address(env, Key::Admin)?.require_auth();
        env.storage().instance().set(&Key::Market, &market);
        Ok(())
    }

    pub fn commit(env: &Env, agent: Address, text: String) -> Result<BytesN<32>, Error> {
        agent.require_auth();
        if text.is_empty() || text.len() > MAX_RATIONALE_BYTES {
            return Err(Error::InvalidRationale);
        }
        let hash: BytesN<32> = env.crypto().sha256(&text.to_bytes()).into();
        let key = Key::Commit(agent.clone(), hash.clone());
        env.storage()
            .persistent()
            .set(&key, &env.ledger().timestamp());
        bump_persistent(env, &key);
        bump_instance(env);
        Committed {
            agent,
            hash: hash.clone(),
            text,
        }
        .publish(env);
        Ok(hash)
    }

    pub fn is_committed(env: &Env, agent: Address, hash: BytesN<32>) -> bool {
        env.storage().persistent().has(&Key::Commit(agent, hash))
    }

    pub fn consume(env: &Env, agent: Address, hash: BytesN<32>) -> Result<(), Error> {
        instance_address(env, Key::Market)?.require_auth();
        let key = Key::Commit(agent.clone(), hash.clone());
        if !env.storage().persistent().has(&key) {
            return Err(Error::MissingRationale);
        }
        env.storage().persistent().remove(&key);
        Consumed { agent, hash }.publish(env);
        Ok(())
    }
}

#[cfg(test)]
mod test;
