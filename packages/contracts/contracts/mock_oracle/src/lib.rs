#![no_std]

use shared::{bump_instance, bump_persistent, Asset, PriceData};
use soroban_sdk::{contract, contractevent, contractimpl, contracttype, Address, Env, Symbol, Vec};

#[contracttype]
#[derive(Clone)]
enum Key {
    Admin,
    Decimals,
    Resolution,
    Assets,
    Slot(Asset, u64),
    Last(Asset),
}

#[contractevent]
pub struct PriceSet {
    #[topic]
    pub asset: Asset,
    pub price: i128,
    pub timestamp: u64,
}

fn resolution(env: &Env) -> u64 {
    env.storage()
        .instance()
        .get::<_, u32>(&Key::Resolution)
        .unwrap() as u64
}

fn slot(env: &Env, timestamp: u64) -> u64 {
    timestamp - timestamp % resolution(env)
}

fn require_admin(env: &Env) {
    env.storage()
        .instance()
        .get::<_, Address>(&Key::Admin)
        .unwrap()
        .require_auth();
}

fn write(env: &Env, asset: Asset, price: i128, timestamp: u64) {
    let at = slot(env, timestamp);
    let key = Key::Slot(asset.clone(), at);
    env.storage().persistent().set(&key, &price);
    bump_persistent(env, &key);
    let last_key = Key::Last(asset.clone());
    let last: Option<PriceData> = env.storage().persistent().get(&last_key);
    if last.is_none_or(|current| current.timestamp <= at) {
        env.storage().persistent().set(
            &last_key,
            &PriceData {
                price,
                timestamp: at,
            },
        );
        bump_persistent(env, &last_key);
    }
    bump_instance(env);
    PriceSet {
        asset,
        price,
        timestamp: at,
    }
    .publish(env);
}

#[contract]
pub struct MockOracle;

#[contractimpl]
impl MockOracle {
    pub fn __constructor(
        env: &Env,
        admin: Address,
        decimals: u32,
        resolution: u32,
        assets: Vec<Symbol>,
    ) {
        let storage = env.storage().instance();
        storage.set(&Key::Admin, &admin);
        storage.set(&Key::Decimals, &decimals);
        storage.set(&Key::Resolution, &resolution);
        let mut list = Vec::new(env);
        for symbol in assets.iter() {
            list.push_back(Asset::Other(symbol));
        }
        storage.set(&Key::Assets, &list);
    }

    pub fn set_price(env: &Env, asset: Asset, price: i128, timestamp: u64) {
        require_admin(env);
        write(env, asset, price, timestamp);
    }

    pub fn set_prices(env: &Env, assets: Vec<Symbol>, prices: Vec<i128>, timestamp: u64) {
        require_admin(env);
        for (symbol, price) in assets.iter().zip(prices.iter()) {
            write(env, Asset::Other(symbol), price, timestamp);
        }
    }

    pub fn base(env: &Env) -> Asset {
        Asset::Other(Symbol::new(env, "USD"))
    }

    pub fn assets(env: &Env) -> Vec<Asset> {
        env.storage().instance().get(&Key::Assets).unwrap()
    }

    pub fn decimals(env: &Env) -> u32 {
        env.storage().instance().get(&Key::Decimals).unwrap()
    }

    pub fn resolution(env: &Env) -> u32 {
        resolution(env) as u32
    }

    pub fn price(env: &Env, asset: Asset, timestamp: u64) -> Option<PriceData> {
        let at = slot(env, timestamp);
        env.storage()
            .persistent()
            .get(&Key::Slot(asset, at))
            .map(|price| PriceData {
                price,
                timestamp: at,
            })
    }

    pub fn prices(env: &Env, asset: Asset, records: u32) -> Option<Vec<PriceData>> {
        let last = Self::lastprice(env, asset.clone())?;
        let mut out = Vec::new(env);
        let step = resolution(env);
        for index in 0..records as u64 {
            let Some(at) = last.timestamp.checked_sub(index * step) else {
                break;
            };
            if let Some(found) = Self::price(env, asset.clone(), at) {
                out.push_back(found);
            }
        }
        Some(out)
    }

    pub fn lastprice(env: &Env, asset: Asset) -> Option<PriceData> {
        env.storage().persistent().get(&Key::Last(asset))
    }
}

#[cfg(test)]
mod test;
