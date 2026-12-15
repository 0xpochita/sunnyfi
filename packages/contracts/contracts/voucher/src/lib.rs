#![no_std]

use shared::{bump_instance, Error};
use soroban_sdk::{
    contract, contractimpl, contracttype, panic_with_error, Address, Env, MuxedAddress, String,
};
use stellar_tokens::fungible::{
    burnable::FungibleBurnable,
    emit_transfer,
    total_supply::{FungibleTotalSupply, TotalSupply},
    Base, Compose, ContractOverrides, FungibleToken,
};

#[contracttype]
#[derive(Clone)]
enum Key {
    Admin,
    Vault,
    Market,
    Reserve,
    Guard,
    Paused,
}

fn read(env: &Env, key: Key) -> Address {
    env.storage()
        .instance()
        .get(&key)
        .unwrap_or_else(|| panic_with_error!(env, Error::NotLinked))
}

fn require_system_leg(env: &Env, from: &Address, to: &Address) {
    let system = [
        read(env, Key::Market),
        read(env, Key::Reserve),
        read(env, Key::Vault),
    ];
    if system
        .iter()
        .any(|address| address == from || address == to)
    {
        return;
    }
    panic_with_error!(env, Error::TransferRestricted);
}

fn require_keeper(env: &Env, caller: &Address) {
    caller.require_auth();
    if *caller != read(env, Key::Guard) && *caller != read(env, Key::Admin) {
        panic_with_error!(env, Error::Unauthorized);
    }
}

#[contract]
pub struct SunVoucher;

#[contractimpl]
impl SunVoucher {
    pub fn __constructor(env: &Env, admin: Address) {
        Base::set_metadata(
            env,
            7,
            String::from_str(env, "Sun Voucher"),
            String::from_str(env, "SV"),
        );
        env.storage().instance().set(&Key::Admin, &admin);
    }

    pub fn link(env: &Env, vault: Address, market: Address, reserve: Address, guard: Address) {
        read(env, Key::Admin).require_auth();
        let storage = env.storage().instance();
        storage.set(&Key::Vault, &vault);
        storage.set(&Key::Market, &market);
        storage.set(&Key::Reserve, &reserve);
        storage.set(&Key::Guard, &guard);
    }

    pub fn mint(env: &Env, to: Address, amount: i128) -> Result<(), Error> {
        read(env, Key::Vault).require_auth();
        if Self::paused(env) {
            return Err(Error::Paused);
        }
        if amount <= 0 {
            return Err(Error::InvalidAmount);
        }
        <Self as FungibleToken>::ContractType::mint(env, &to, amount);
        bump_instance(env);
        Ok(())
    }

    pub fn pull(env: &Env, owner: Address, amount: i128) -> Result<(), Error> {
        let market = read(env, Key::Market);
        market.require_auth();
        if amount <= 0 {
            return Err(Error::InvalidAmount);
        }
        if Base::balance(env, &owner) < amount {
            return Err(Error::InsufficientVouchers);
        }
        Base::update(env, Some(&owner), Some(&market), amount);
        emit_transfer(env, &owner, &market, None, amount);
        Ok(())
    }

    pub fn paused(env: &Env) -> bool {
        env.storage().instance().get(&Key::Paused).unwrap_or(false)
    }

    pub fn pause(env: &Env, caller: Address) {
        require_keeper(env, &caller);
        env.storage().instance().set(&Key::Paused, &true);
    }

    pub fn unpause(env: &Env, caller: Address) {
        caller.require_auth();
        if caller != read(env, Key::Admin) {
            panic_with_error!(env, Error::Unauthorized);
        }
        env.storage().instance().set(&Key::Paused, &false);
    }
}

#[contractimpl(contracttrait)]
impl FungibleToken for SunVoucher {
    type ContractType = Compose<(TotalSupply,)>;

    fn transfer(env: &Env, from: Address, to: MuxedAddress, amount: i128) {
        require_system_leg(env, &from, &to.address());
        if Base::balance(env, &from) < amount {
            panic_with_error!(env, Error::InsufficientVouchers);
        }
        Self::ContractType::transfer(env, &from, &to, amount);
    }

    fn transfer_from(env: &Env, spender: Address, from: Address, to: Address, amount: i128) {
        require_system_leg(env, &from, &to);
        Self::ContractType::transfer_from(env, &spender, &from, &to, amount);
    }
}

#[contractimpl(contracttrait)]
impl FungibleTotalSupply for SunVoucher {}

#[contractimpl(contracttrait)]
impl FungibleBurnable for SunVoucher {}

#[cfg(test)]
mod test;
