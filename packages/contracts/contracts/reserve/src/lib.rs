#![no_std]

use shared::{bump_instance, Error, VaultClient, VoucherClient};
use soroban_sdk::{
    contract, contractevent, contractimpl, contracttype, token::TokenClient, Address, Env,
};

#[contracttype]
#[derive(Clone)]
enum Key {
    Usdc,
    Voucher,
    Vault,
}

#[contractevent]
pub struct Redeemed {
    #[topic]
    pub owner: Address,
    pub vouchers: i128,
    pub payout: i128,
}

fn address(env: &Env, key: Key) -> Address {
    env.storage().instance().get(&key).unwrap()
}

pub fn payout_for(held: i128, vouchers: i128, outstanding: i128) -> i128 {
    if held >= outstanding {
        return vouchers;
    }
    held * vouchers / outstanding
}

#[contract]
pub struct Reserve;

#[contractimpl]
impl Reserve {
    pub fn __constructor(env: &Env, usdc: Address, voucher: Address, vault: Address) {
        let storage = env.storage().instance();
        storage.set(&Key::Usdc, &usdc);
        storage.set(&Key::Voucher, &voucher);
        storage.set(&Key::Vault, &vault);
    }

    pub fn balance(env: &Env) -> i128 {
        TokenClient::new(env, &address(env, Key::Usdc)).balance(&env.current_contract_address())
    }

    pub fn redeem(env: &Env, from: Address, vouchers: i128) -> Result<i128, Error> {
        from.require_auth();
        if vouchers <= 0 {
            return Err(Error::InvalidAmount);
        }
        if !VaultClient::new(env, &address(env, Key::Vault)).has_matured(&from) {
            return Err(Error::NotMatured);
        }
        let voucher = VoucherClient::new(env, &address(env, Key::Voucher));
        if voucher.balance(&from) < vouchers {
            return Err(Error::InsufficientVouchers);
        }
        let payout = payout_for(Self::balance(env), vouchers, voucher.total_supply());
        voucher.burn(&from, &vouchers);
        if payout > 0 {
            TokenClient::new(env, &address(env, Key::Usdc)).transfer(
                &env.current_contract_address(),
                &from,
                &payout,
            );
        }
        bump_instance(env);
        Redeemed {
            owner: from,
            vouchers,
            payout,
        }
        .publish(env);
        Ok(payout)
    }
}
