#![no_std]

use shared::{bump_instance, Error, MintableClient};
use soroban_sdk::{contract, contractimpl, contracttype, token::TokenClient, Address, Env};

pub const APR_SCALE: i128 = 10_000_000;

#[contracttype]
#[derive(Clone)]
enum Key {
    Admin,
    Usdc,
    Vault,
    Apr,
    SecondsPerDay,
    LastAccrual,
}

fn get<T: soroban_sdk::TryFromVal<Env, soroban_sdk::Val>>(env: &Env, key: Key) -> T {
    env.storage()
        .instance()
        .get(&key)
        .unwrap_or_else(|| soroban_sdk::panic_with_error!(env, Error::NotLinked))
}

fn usdc(env: &Env) -> TokenClient<'_> {
    TokenClient::new(env, &get::<Address>(env, Key::Usdc))
}

fn interest_on(env: &Env, principal: i128) -> i128 {
    let last: u64 = get(env, Key::LastAccrual);
    let elapsed = env.ledger().timestamp().saturating_sub(last) as i128;
    let apr: i128 = get(env, Key::Apr);
    let seconds_per_day: u64 = get(env, Key::SecondsPerDay);
    let year = 365 * seconds_per_day as i128;
    principal * apr * elapsed / (year * APR_SCALE)
}

fn accrue(env: &Env, excluded: i128) {
    let held = usdc(env).balance(&env.current_contract_address()) - excluded;
    let interest = interest_on(env, held);
    if interest > 0 {
        MintableClient::new(env, &get::<Address>(env, Key::Usdc))
            .mint(&env.current_contract_address(), &interest);
    }
    env.storage()
        .instance()
        .set(&Key::LastAccrual, &env.ledger().timestamp());
    bump_instance(env);
}

fn require_vault(env: &Env) {
    get::<Address>(env, Key::Vault).require_auth();
}

#[contract]
pub struct MockYield;

#[contractimpl]
impl MockYield {
    pub fn __constructor(
        env: &Env,
        admin: Address,
        usdc: Address,
        apr: i128,
        seconds_per_day: u64,
    ) {
        let storage = env.storage().instance();
        storage.set(&Key::Admin, &admin);
        storage.set(&Key::Usdc, &usdc);
        storage.set(&Key::Apr, &apr);
        storage.set(&Key::SecondsPerDay, &seconds_per_day);
        storage.set(&Key::LastAccrual, &env.ledger().timestamp());
    }

    pub fn set_vault(env: &Env, vault: Address) {
        get::<Address>(env, Key::Admin).require_auth();
        env.storage().instance().set(&Key::Vault, &vault);
    }

    pub fn set_apr(env: &Env, apr: i128) -> Result<(), Error> {
        get::<Address>(env, Key::Admin).require_auth();
        if apr < 0 {
            return Err(Error::InvalidAmount);
        }
        accrue(env, 0);
        env.storage().instance().set(&Key::Apr, &apr);
        Ok(())
    }

    pub fn deposit(env: &Env, amount: i128) {
        require_vault(env);
        accrue(env, amount);
    }

    pub fn withdraw(env: &Env, amount: i128, to: Address) {
        require_vault(env);
        accrue(env, 0);
        usdc(env).transfer(&env.current_contract_address(), &to, &amount);
    }

    pub fn balance(env: &Env) -> i128 {
        let held = usdc(env).balance(&env.current_contract_address());
        held + interest_on(env, held)
    }

    pub fn supply_apr(env: &Env) -> i128 {
        get(env, Key::Apr)
    }
}
