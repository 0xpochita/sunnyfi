#![no_std]

use soroban_sdk::{contractclient, contracterror, contracttype, Address, BytesN, Env, Symbol, Vec};

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    EarlyWithdrawal = 1,
    InsufficientVouchers = 2,
    CoverageTooLow = 3,
    StalePrice = 4,
    PriceDeviation = 5,
    CircuitBreaker = 6,
    MandateExceeded = 7,
    MandateRevoked = 8,
    BettingClosed = 9,
    AssetNotInMandate = 10,
    MissingRationale = 11,
    AgentNotAllowed = 12,
    MarketNotResolvable = 13,
    Unauthorized = 100,
    InvalidAmount = 101,
    NotFound = 102,
    InvalidTerm = 103,
    NotMatured = 104,
    Paused = 105,
    NoPrice = 106,
    TooEarly = 107,
    NothingToClaim = 108,
    TransferRestricted = 109,
    FaucetCooldown = 110,
    InvalidMandate = 111,
    NotLinked = 112,
    AlreadyClosed = 113,
    InvalidRationale = 114,
}

pub const DAY_IN_LEDGERS: u32 = 17_280;
pub const BUMP_THRESHOLD: u32 = 7 * DAY_IN_LEDGERS;
pub const BUMP_TO: u32 = 30 * DAY_IN_LEDGERS;
pub const BPS: i128 = 10_000;

pub fn bump_instance(env: &Env) {
    env.storage().instance().extend_ttl(BUMP_THRESHOLD, BUMP_TO);
}

pub fn bump_persistent<K>(env: &Env, key: &K)
where
    K: soroban_sdk::IntoVal<Env, soroban_sdk::Val>,
{
    env.storage()
        .persistent()
        .extend_ttl(key, BUMP_THRESHOLD, BUMP_TO);
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum Asset {
    Stellar(Address),
    Other(Symbol),
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PriceData {
    pub price: i128,
    pub timestamp: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Mandate {
    pub assets: Vec<Symbol>,
    pub max_per_market: i128,
    pub max_per_day: i128,
    pub max_open_markets: u32,
    pub min_seconds_to_expiry: u64,
    pub expires_at: u64,
}

#[contracttype]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum Side {
    No = 0,
    Yes = 1,
}

#[contractclient(name = "Sep40Client")]
pub trait Sep40 {
    fn decimals(env: Env) -> u32;
    fn resolution(env: Env) -> u32;
    fn price(env: Env, asset: Asset, timestamp: u64) -> Option<PriceData>;
    fn lastprice(env: Env, asset: Asset) -> Option<PriceData>;
}

#[contractclient(name = "YieldSourceClient")]
pub trait YieldSource {
    fn deposit(env: Env, amount: i128);
    fn withdraw(env: Env, amount: i128, to: Address);
    fn balance(env: Env) -> i128;
    fn supply_apr(env: Env) -> i128;
}

#[contractclient(name = "VoucherClient")]
pub trait Voucher {
    fn mint(env: Env, to: Address, amount: i128);
    fn pull(env: Env, owner: Address, amount: i128);
    fn balance(env: Env, id: Address) -> i128;
    fn total_supply(env: Env) -> i128;
    fn burn(env: Env, from: Address, amount: i128);
    fn transfer(env: Env, from: Address, to: Address, amount: i128);
}

#[contractclient(name = "MintableClient")]
pub trait Mintable {
    fn mint(env: Env, to: Address, amount: i128);
}

#[contractclient(name = "MandateClient")]
pub trait MandateRegistry {
    fn is_agent(env: Env, owner: Address, agent: Address) -> bool;
    fn check_and_record(
        env: Env,
        owner: Address,
        agent: Address,
        asset: Symbol,
        market_id: u64,
        amount: i128,
        expiry: u64,
    ) -> Result<(), Error>;
}

#[contractclient(name = "RationaleClient")]
pub trait RationaleLog {
    fn consume(env: Env, agent: Address, hash: BytesN<32>) -> Result<(), Error>;
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct GuardedPrice {
    pub price: i128,
    pub timestamp: u64,
}

#[contractclient(name = "GuardClient")]
pub trait Guard {
    fn is_supported(env: Env, asset: Symbol) -> bool;
    fn get_guarded_price(env: Env, asset: Symbol, ts: u64) -> Result<GuardedPrice, Error>;
}

#[contractclient(name = "VaultClient")]
pub trait VaultView {
    fn has_matured(env: Env, owner: Address) -> bool;
}

pub fn lift<T, C>(
    result: Result<Result<T, C>, Result<Error, soroban_sdk::InvokeError>>,
    fallback: Error,
) -> Result<T, Error> {
    match result {
        Ok(Ok(value)) => Ok(value),
        Err(Ok(error)) => Err(error),
        _ => Err(fallback),
    }
}
