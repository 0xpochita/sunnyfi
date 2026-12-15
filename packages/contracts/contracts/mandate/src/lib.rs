#![no_std]

use shared::{bump_instance, bump_persistent, Error, Mandate, VoucherClient};
use soroban_sdk::{
    contract, contractevent, contractimpl, contracttype, Address, Env, Map, Symbol, Vec,
};

pub const DAY_SECONDS: u64 = 86_400;

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct MarketSpend {
    pub spent: i128,
    pub expiry: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Record {
    pub mandate: Mandate,
    pub revoked: bool,
    pub day_start: u64,
    pub spent_today: i128,
    pub markets: Map<u64, MarketSpend>,
}

#[contracttype]
#[derive(Clone)]
enum Key {
    Admin,
    Voucher,
    Market,
    Record(Address, Address),
    Agents(Address),
}

#[contractevent]
pub struct MandateSet {
    #[topic]
    pub owner: Address,
    #[topic]
    pub agent: Address,
    pub mandate: Mandate,
}

#[contractevent]
pub struct MandateRevokedEvent {
    #[topic]
    pub owner: Address,
    #[topic]
    pub agent: Address,
}

fn instance_address(env: &Env, key: Key) -> Result<Address, Error> {
    env.storage().instance().get(&key).ok_or(Error::NotLinked)
}

fn validate(env: &Env, owner: &Address, mandate: &Mandate) -> Result<(), Error> {
    let shaped = !mandate.assets.is_empty()
        && mandate.max_per_market > 0
        && mandate.max_per_day >= mandate.max_per_market
        && mandate.max_open_markets > 0
        && mandate.expires_at > env.ledger().timestamp();
    if !shaped {
        return Err(Error::InvalidMandate);
    }
    let voucher = VoucherClient::new(env, &instance_address(env, Key::Voucher)?);
    if mandate.max_per_day > voucher.balance(owner) {
        return Err(Error::InvalidMandate);
    }
    Ok(())
}

fn exceeds(record: &Record, market_id: u64, amount: i128, expiry: u64, now: u64) -> bool {
    let mandate = &record.mandate;
    let in_market = record
        .markets
        .get(market_id)
        .map(|entry| entry.spent)
        .unwrap_or(0);
    let is_new = !record.markets.contains_key(market_id);
    expiry.saturating_sub(now) < mandate.min_seconds_to_expiry
        || in_market + amount > mandate.max_per_market
        || record.spent_today + amount > mandate.max_per_day
        || (is_new && record.markets.len() >= mandate.max_open_markets)
}

#[contract]
pub struct MandateRegistry;

#[contractimpl]
impl MandateRegistry {
    pub fn __constructor(env: &Env, admin: Address, voucher: Address) {
        env.storage().instance().set(&Key::Admin, &admin);
        env.storage().instance().set(&Key::Voucher, &voucher);
    }

    pub fn link_market(env: &Env, market: Address) -> Result<(), Error> {
        instance_address(env, Key::Admin)?.require_auth();
        env.storage().instance().set(&Key::Market, &market);
        Ok(())
    }

    pub fn set(env: &Env, owner: Address, agent: Address, mandate: Mandate) -> Result<(), Error> {
        owner.require_auth();
        validate(env, &owner, &mandate)?;
        let record = Record {
            mandate: mandate.clone(),
            revoked: false,
            day_start: env.ledger().timestamp(),
            spent_today: 0,
            markets: Map::new(env),
        };
        let key = Key::Record(owner.clone(), agent.clone());
        env.storage().persistent().set(&key, &record);
        bump_persistent(env, &key);

        let agents_key = Key::Agents(owner.clone());
        let mut agents: Vec<Address> = env
            .storage()
            .persistent()
            .get(&agents_key)
            .unwrap_or(Vec::new(env));
        if !agents.contains(&agent) {
            agents.push_back(agent.clone());
            env.storage().persistent().set(&agents_key, &agents);
        }
        bump_persistent(env, &agents_key);
        bump_instance(env);
        MandateSet {
            owner,
            agent,
            mandate,
        }
        .publish(env);
        Ok(())
    }

    pub fn revoke(env: &Env, owner: Address, agent: Address) -> Result<(), Error> {
        owner.require_auth();
        let key = Key::Record(owner.clone(), agent.clone());
        let mut record: Record = env
            .storage()
            .persistent()
            .get(&key)
            .ok_or(Error::NotFound)?;
        record.revoked = true;
        env.storage().persistent().set(&key, &record);
        MandateRevokedEvent { owner, agent }.publish(env);
        Ok(())
    }

    pub fn get(env: &Env, owner: Address, agent: Address) -> Option<Record> {
        env.storage().persistent().get(&Key::Record(owner, agent))
    }

    pub fn agents(env: &Env, owner: Address) -> Vec<Address> {
        env.storage()
            .persistent()
            .get(&Key::Agents(owner))
            .unwrap_or(Vec::new(env))
    }

    pub fn is_agent(env: &Env, owner: Address, agent: Address) -> bool {
        env.storage().persistent().has(&Key::Record(owner, agent))
    }

    pub fn check_and_record(
        env: &Env,
        owner: Address,
        agent: Address,
        asset: Symbol,
        market_id: u64,
        amount: i128,
        expiry: u64,
    ) -> Result<(), Error> {
        instance_address(env, Key::Market)?.require_auth();
        let key = Key::Record(owner, agent);
        let mut record: Record = env
            .storage()
            .persistent()
            .get(&key)
            .ok_or(Error::MandateRevoked)?;
        let now = env.ledger().timestamp();
        if record.revoked || now >= record.mandate.expires_at {
            return Err(Error::MandateRevoked);
        }
        if !record.mandate.assets.contains(&asset) {
            return Err(Error::AssetNotInMandate);
        }
        if now >= record.day_start + DAY_SECONDS {
            record.day_start = now;
            record.spent_today = 0;
        }
        for (id, entry) in record.markets.clone().iter() {
            if entry.expiry <= now {
                record.markets.remove(id);
            }
        }
        if exceeds(&record, market_id, amount, expiry, now) {
            return Err(Error::MandateExceeded);
        }
        let spent = record
            .markets
            .get(market_id)
            .map(|entry| entry.spent)
            .unwrap_or(0)
            + amount;
        record.markets.set(market_id, MarketSpend { spent, expiry });
        record.spent_today += amount;
        env.storage().persistent().set(&key, &record);
        bump_persistent(env, &key);
        Ok(())
    }
}

#[cfg(test)]
mod test;
