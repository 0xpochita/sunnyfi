#![no_std]

use shared::{bump_instance, bump_persistent, Error};
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, MuxedAddress, String};
use stellar_tokens::fungible::{
    burnable::FungibleBurnable,
    total_supply::{FungibleTotalSupply, TotalSupply},
    Base, Compose, FungibleToken,
};

pub const FAUCET_AMOUNT: i128 = 10_000_000_000;
pub const FAUCET_COOLDOWN: u64 = 3_600;

#[contracttype]
#[derive(Clone)]
enum Key {
    Admin,
    Minter,
    LastClaim(Address),
}

fn admin(env: &Env) -> Address {
    env.storage().instance().get(&Key::Admin).unwrap()
}

#[contract]
pub struct MockUsdc;

#[contractimpl]
impl MockUsdc {
    pub fn __constructor(env: &Env, admin: Address) {
        Base::set_metadata(
            env,
            7,
            String::from_str(env, "USD Coin (Sunnyfi testnet mock)"),
            String::from_str(env, "USDC"),
        );
        env.storage().instance().set(&Key::Admin, &admin);
        env.storage().instance().set(&Key::Minter, &admin);
    }

    pub fn set_minter(env: &Env, minter: Address) {
        admin(env).require_auth();
        env.storage().instance().set(&Key::Minter, &minter);
    }

    pub fn minter(env: &Env) -> Address {
        env.storage().instance().get(&Key::Minter).unwrap()
    }

    pub fn mint(env: &Env, to: Address, amount: i128) -> Result<(), Error> {
        Self::minter(env).require_auth();
        if amount <= 0 {
            return Err(Error::InvalidAmount);
        }
        <Self as FungibleToken>::ContractType::mint(env, &to, amount);
        bump_instance(env);
        Ok(())
    }

    pub fn faucet(env: &Env, to: Address) -> Result<i128, Error> {
        let key = Key::LastClaim(to.clone());
        let now = env.ledger().timestamp();
        let last: Option<u64> = env.storage().persistent().get(&key);
        if last.is_some_and(|claimed| now < claimed + FAUCET_COOLDOWN) {
            return Err(Error::FaucetCooldown);
        }
        env.storage().persistent().set(&key, &now);
        bump_persistent(env, &key);
        <Self as FungibleToken>::ContractType::mint(env, &to, FAUCET_AMOUNT);
        bump_instance(env);
        Ok(FAUCET_AMOUNT)
    }
}

#[contractimpl(contracttrait)]
impl FungibleToken for MockUsdc {
    type ContractType = Compose<(TotalSupply,)>;
}

#[contractimpl(contracttrait)]
impl FungibleTotalSupply for MockUsdc {}

#[contractimpl(contracttrait)]
impl FungibleBurnable for MockUsdc {}

#[cfg(test)]
mod test;
