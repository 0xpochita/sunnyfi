#![no_std]

use shared::{
    bump_instance, bump_persistent, Error, MandateClient, VoucherClient, YieldSourceClient, BPS,
};
use soroban_sdk::{
    contract, contractevent, contractimpl, contracttype, token::TokenClient, Address, Env, Vec,
};

pub const APR_SCALE: i128 = 10_000_000;
pub const BUFFER_BPS: i128 = 8_000;
pub const MIN_COVERAGE_BPS: i128 = 11_000;
pub const MIN_DEPOSIT: i128 = 1_0000000;
pub const TERMS: [u32; 2] = [30, 90];

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Position {
    pub id: u64,
    pub owner: Address,
    pub principal: i128,
    pub term_days: u32,
    pub opened_at: u64,
    pub matures_at: u64,
    pub apr: i128,
    pub expected_yield: i128,
    pub vouchers: i128,
    pub withdrawn: bool,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Quote {
    pub apr: i128,
    pub expected_yield: i128,
    pub vouchers: i128,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Solvency {
    pub principal: i128,
    pub position_value: i128,
    pub reserve: i128,
    pub outstanding: i128,
    pub projected: i128,
    pub coverage_bps: i128,
}

#[contracttype]
#[derive(Clone)]
enum Key {
    Admin,
    Usdc,
    Voucher,
    YieldSource,
    Reserve,
    Mandate,
    SecondsPerDay,
    MaxApr,
    NextId,
    TotalPrincipal,
    ExpectedOpen,
    HarvestedOpen,
    Position(u64),
    Owned(Address),
}

#[contractevent]
pub struct Deposited {
    #[topic]
    pub owner: Address,
    pub position_id: u64,
    pub principal: i128,
    pub term_days: u32,
    pub vouchers: i128,
    pub matures_at: u64,
}

#[contractevent]
pub struct Withdrawn {
    #[topic]
    pub owner: Address,
    pub position_id: u64,
    pub principal: i128,
}

#[contractevent]
pub struct Harvested {
    pub amount: i128,
}

fn address(env: &Env, key: Key) -> Result<Address, Error> {
    env.storage().instance().get(&key).ok_or(Error::NotLinked)
}

fn number(env: &Env, key: Key) -> i128 {
    env.storage().instance().get(&key).unwrap_or(0)
}

fn set_number(env: &Env, key: Key, value: i128) {
    env.storage().instance().set(&key, &value);
}

fn projected(env: &Env) -> i128 {
    (number(env, Key::ExpectedOpen) - number(env, Key::HarvestedOpen)).max(0)
}

fn coverage_bps(backing: i128, outstanding: i128) -> i128 {
    if outstanding <= 0 {
        return i128::MAX;
    }
    backing * BPS / outstanding
}

#[contract]
pub struct Vault;

#[contractimpl]
impl Vault {
    pub fn __constructor(
        env: &Env,
        admin: Address,
        usdc: Address,
        voucher: Address,
        yield_source: Address,
        seconds_per_day: u64,
        max_apr: i128,
    ) {
        let storage = env.storage().instance();
        storage.set(&Key::Admin, &admin);
        storage.set(&Key::Usdc, &usdc);
        storage.set(&Key::Voucher, &voucher);
        storage.set(&Key::YieldSource, &yield_source);
        storage.set(&Key::SecondsPerDay, &seconds_per_day);
        storage.set(&Key::MaxApr, &max_apr);
    }

    pub fn link(env: &Env, reserve: Address, mandate: Address) -> Result<(), Error> {
        address(env, Key::Admin)?.require_auth();
        env.storage().instance().set(&Key::Reserve, &reserve);
        env.storage().instance().set(&Key::Mandate, &mandate);
        Ok(())
    }

    pub fn seconds_per_day(env: &Env) -> u64 {
        env.storage().instance().get(&Key::SecondsPerDay).unwrap()
    }

    pub fn quote(env: &Env, amount: i128, term_days: u32) -> Result<Quote, Error> {
        if !TERMS.contains(&term_days) {
            return Err(Error::InvalidTerm);
        }
        let live = YieldSourceClient::new(env, &address(env, Key::YieldSource)?).supply_apr();
        let apr = live.min(number(env, Key::MaxApr));
        let expected_yield = amount * apr * term_days as i128 / (365 * APR_SCALE);
        let vouchers = expected_yield * BUFFER_BPS / BPS;
        Ok(Quote {
            apr,
            expected_yield,
            vouchers,
        })
    }

    pub fn deposit(env: &Env, from: Address, amount: i128, term_days: u32) -> Result<u64, Error> {
        from.require_auth();
        if amount < MIN_DEPOSIT {
            return Err(Error::InvalidAmount);
        }
        let quote = Self::quote(env, amount, term_days)?;
        if quote.vouchers <= 0 {
            return Err(Error::InvalidAmount);
        }
        let usdc = TokenClient::new(env, &address(env, Key::Usdc)?);
        let voucher = VoucherClient::new(env, &address(env, Key::Voucher)?);
        let reserve = address(env, Key::Reserve)?;
        let backing = usdc.balance(&reserve) + projected(env) + quote.expected_yield;
        let outstanding = voucher.total_supply() + quote.vouchers;
        if coverage_bps(backing, outstanding) < MIN_COVERAGE_BPS {
            return Err(Error::CoverageTooLow);
        }

        let source_address = address(env, Key::YieldSource)?;
        usdc.transfer(&from, &source_address, &amount);
        YieldSourceClient::new(env, &source_address).deposit(&amount);
        voucher.mint(&from, &quote.vouchers);

        let id = env
            .storage()
            .instance()
            .get::<_, u64>(&Key::NextId)
            .unwrap_or(0)
            + 1;
        let now = env.ledger().timestamp();
        let matures_at = now + term_days as u64 * Self::seconds_per_day(env);
        let position = Position {
            id,
            owner: from.clone(),
            principal: amount,
            term_days,
            opened_at: now,
            matures_at,
            apr: quote.apr,
            expected_yield: quote.expected_yield,
            vouchers: quote.vouchers,
            withdrawn: false,
        };
        let key = Key::Position(id);
        env.storage().persistent().set(&key, &position);
        bump_persistent(env, &key);
        let owned_key = Key::Owned(from.clone());
        let mut owned: Vec<u64> = env
            .storage()
            .persistent()
            .get(&owned_key)
            .unwrap_or(Vec::new(env));
        owned.push_back(id);
        env.storage().persistent().set(&owned_key, &owned);
        bump_persistent(env, &owned_key);

        env.storage().instance().set(&Key::NextId, &id);
        set_number(
            env,
            Key::TotalPrincipal,
            number(env, Key::TotalPrincipal) + amount,
        );
        set_number(
            env,
            Key::ExpectedOpen,
            number(env, Key::ExpectedOpen) + quote.expected_yield,
        );
        bump_instance(env);

        Deposited {
            owner: from,
            position_id: id,
            principal: amount,
            term_days,
            vouchers: quote.vouchers,
            matures_at,
        }
        .publish(env);
        Ok(id)
    }

    pub fn withdraw(env: &Env, caller: Address, position_id: u64) -> Result<i128, Error> {
        caller.require_auth();
        let key = Key::Position(position_id);
        let mut position: Position = env
            .storage()
            .persistent()
            .get(&key)
            .ok_or(Error::NotFound)?;
        if caller != position.owner {
            let is_agent = address(env, Key::Mandate)
                .map(|mandate| MandateClient::new(env, &mandate).is_agent(&position.owner, &caller))
                .unwrap_or(false);
            return Err(if is_agent {
                Error::AgentNotAllowed
            } else {
                Error::Unauthorized
            });
        }
        if position.withdrawn {
            return Err(Error::NotFound);
        }
        if env.ledger().timestamp() < position.matures_at {
            return Err(Error::EarlyWithdrawal);
        }

        YieldSourceClient::new(env, &address(env, Key::YieldSource)?)
            .withdraw(&position.principal, &position.owner);
        position.withdrawn = true;
        env.storage().persistent().set(&key, &position);

        let harvested = number(env, Key::HarvestedOpen);
        set_number(
            env,
            Key::TotalPrincipal,
            number(env, Key::TotalPrincipal) - position.principal,
        );
        set_number(
            env,
            Key::ExpectedOpen,
            number(env, Key::ExpectedOpen) - position.expected_yield,
        );
        set_number(
            env,
            Key::HarvestedOpen,
            harvested - harvested.min(position.expected_yield),
        );
        bump_instance(env);

        Withdrawn {
            owner: position.owner,
            position_id,
            principal: position.principal,
        }
        .publish(env);
        Ok(position.principal)
    }

    pub fn harvest(env: &Env) -> Result<i128, Error> {
        let source = YieldSourceClient::new(env, &address(env, Key::YieldSource)?);
        let interest = source.balance() - number(env, Key::TotalPrincipal);
        if interest <= 0 {
            return Ok(0);
        }
        source.withdraw(&interest, &address(env, Key::Reserve)?);
        set_number(
            env,
            Key::HarvestedOpen,
            number(env, Key::HarvestedOpen) + interest,
        );
        bump_instance(env);
        Harvested { amount: interest }.publish(env);
        Ok(interest)
    }

    pub fn solvency(env: &Env) -> Result<Solvency, Error> {
        let reserve =
            TokenClient::new(env, &address(env, Key::Usdc)?).balance(&address(env, Key::Reserve)?);
        let outstanding = VoucherClient::new(env, &address(env, Key::Voucher)?).total_supply();
        let position_value =
            YieldSourceClient::new(env, &address(env, Key::YieldSource)?).balance();
        let projected = projected(env);
        Ok(Solvency {
            principal: number(env, Key::TotalPrincipal),
            position_value,
            reserve,
            outstanding,
            projected,
            coverage_bps: coverage_bps(reserve + projected, outstanding).min(1_000_000),
        })
    }

    pub fn position(env: &Env, position_id: u64) -> Option<Position> {
        env.storage().persistent().get(&Key::Position(position_id))
    }

    pub fn positions(env: &Env, owner: Address) -> Vec<Position> {
        let owned: Vec<u64> = env
            .storage()
            .persistent()
            .get(&Key::Owned(owner))
            .unwrap_or(Vec::new(env));
        let mut out = Vec::new(env);
        for id in owned.iter() {
            if let Some(position) = Self::position(env, id) {
                out.push_back(position);
            }
        }
        out
    }

    pub fn has_matured(env: &Env, owner: Address) -> bool {
        let now = env.ledger().timestamp();
        Self::positions(env, owner)
            .iter()
            .any(|position| now >= position.matures_at)
    }
}
