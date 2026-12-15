#![no_std]

use shared::{bump_instance, Asset, Error, GuardedPrice, PriceData, Sep40Client, BPS};
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, Symbol, Vec};

pub const TARGET_DECIMALS: u32 = 14;

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct GuardConfig {
    pub max_age: u64,
    pub max_deviation_bps: i128,
    pub breaker_bps: i128,
    pub breaker_window: u64,
}

#[contracttype]
#[derive(Clone)]
enum Key {
    Admin,
    Primary,
    Secondaries,
    Config,
    Assets,
}

fn normalize(price: i128, decimals: u32) -> i128 {
    if decimals <= TARGET_DECIMALS {
        price * 10i128.pow(TARGET_DECIMALS - decimals)
    } else {
        price / 10i128.pow(decimals - TARGET_DECIMALS)
    }
}

fn read_at(
    env: &Env,
    source: &Address,
    asset: &Asset,
    ts: u64,
    fallback: bool,
) -> Option<PriceData> {
    let oracle = Sep40Client::new(env, source);
    let decimals = match oracle.try_decimals() {
        Ok(Ok(value)) => value,
        _ => return None,
    };
    let found = match oracle.try_price(asset, &ts) {
        Ok(Ok(Some(data))) => Some(data),
        _ if fallback => match oracle.try_lastprice(asset) {
            Ok(Ok(data)) => data,
            _ => None,
        },
        _ => None,
    }?;
    if found.price <= 0 {
        return None;
    }
    Some(PriceData {
        price: normalize(found.price, decimals),
        timestamp: found.timestamp,
    })
}

fn bps_between(value: i128, reference: i128) -> i128 {
    (value - reference).abs() * BPS / reference
}

fn median(env: &Env, values: &Vec<i128>) -> i128 {
    let mut sorted: Vec<i128> = Vec::new(env);
    for value in values.iter() {
        let position = sorted
            .iter()
            .position(|current| current > value)
            .unwrap_or(sorted.len() as usize);
        sorted.insert(position as u32, value);
    }
    let count = sorted.len();
    let middle = sorted.get_unchecked(count / 2);
    if count % 2 == 1 {
        return middle;
    }
    (middle + sorted.get_unchecked(count / 2 - 1)) / 2
}

#[contract]
pub struct OracleGuard;

#[contractimpl]
impl OracleGuard {
    pub fn __constructor(
        env: &Env,
        admin: Address,
        primary: Address,
        secondaries: Vec<Address>,
        config: GuardConfig,
        assets: Vec<Symbol>,
    ) {
        let storage = env.storage().instance();
        storage.set(&Key::Admin, &admin);
        storage.set(&Key::Primary, &primary);
        storage.set(&Key::Secondaries, &secondaries);
        storage.set(&Key::Config, &config);
        storage.set(&Key::Assets, &assets);
    }

    pub fn set_sources(env: &Env, primary: Address, secondaries: Vec<Address>) {
        Self::admin(env).require_auth();
        env.storage().instance().set(&Key::Primary, &primary);
        env.storage()
            .instance()
            .set(&Key::Secondaries, &secondaries);
    }

    pub fn set_config(env: &Env, config: GuardConfig) {
        Self::admin(env).require_auth();
        env.storage().instance().set(&Key::Config, &config);
    }

    pub fn admin(env: &Env) -> Address {
        env.storage().instance().get(&Key::Admin).unwrap()
    }

    pub fn config(env: &Env) -> GuardConfig {
        env.storage().instance().get(&Key::Config).unwrap()
    }

    pub fn assets(env: &Env) -> Vec<Symbol> {
        env.storage().instance().get(&Key::Assets).unwrap()
    }

    pub fn is_supported(env: &Env, asset: Symbol) -> bool {
        Self::assets(env).contains(&asset)
    }

    pub fn get_guarded_price(env: &Env, asset: Symbol, ts: u64) -> Result<GuardedPrice, Error> {
        if !Self::is_supported(env, asset.clone()) {
            return Err(Error::NoPrice);
        }
        bump_instance(env);
        let config = Self::config(env);
        let primary: Address = env.storage().instance().get(&Key::Primary).unwrap();
        let secondaries: Vec<Address> = env.storage().instance().get(&Key::Secondaries).unwrap();
        let feed = Asset::Other(asset);

        let main = read_at(env, &primary, &feed, ts, true).ok_or(Error::NoPrice)?;
        if main.timestamp.abs_diff(ts) > config.max_age {
            return Err(Error::StalePrice);
        }

        let mut readings = Vec::from_array(env, [main.price]);
        for source in secondaries.iter() {
            if let Some(other) = read_at(env, &source, &feed, ts, true) {
                if other.timestamp.abs_diff(ts) <= config.max_age {
                    readings.push_back(other.price);
                }
            }
        }
        let mid = median(env, &readings);
        if readings
            .iter()
            .any(|value| bps_between(value, mid) > config.max_deviation_bps)
        {
            return Err(Error::PriceDeviation);
        }

        let earlier = ts.saturating_sub(config.breaker_window);
        if let Some(previous) = read_at(env, &primary, &feed, earlier, false) {
            if bps_between(main.price, previous.price) > config.breaker_bps {
                return Err(Error::CircuitBreaker);
            }
        }

        Ok(GuardedPrice {
            price: mid,
            timestamp: main.timestamp,
        })
    }
}

#[cfg(test)]
mod test;
