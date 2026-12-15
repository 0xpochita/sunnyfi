#![no_std]

use shared::{
    bump_instance, bump_persistent, lift, Error, GuardClient, MandateClient, RationaleClient, Side,
    VoucherClient, BPS,
};
use soroban_sdk::{
    contract, contractevent, contractimpl, contracttype, Address, BytesN, Env, Symbol,
};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct MarketConfig {
    pub min_duration: u64,
    pub max_duration: u64,
    pub close_before: u64,
    pub resolve_delay: u64,
    pub void_after: u64,
    pub strike_band_bps: i128,
    pub max_open: u32,
    pub bond: i128,
    pub fee_bps: i128,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum Status {
    Open,
    Resolved(Side),
    Void,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Market {
    pub id: u64,
    pub creator: Address,
    pub asset: Symbol,
    pub strike: i128,
    pub expiry: u64,
    pub close_at: u64,
    pub yes_pool: i128,
    pub no_pool: i128,
    pub status: Status,
    pub settle_price: i128,
    pub bond: i128,
    pub fee: i128,
}

#[contracttype]
#[derive(Clone, Debug, Default, Eq, PartialEq)]
pub struct Stake {
    pub yes: i128,
    pub no: i128,
}

#[contracttype]
#[derive(Clone)]
enum Key {
    Admin,
    Voucher,
    Mandate,
    Rationale,
    Guard,
    Keeper,
    Config,
    NextId,
    OpenCount,
    Paused,
    Market(u64),
    Stake(u64, Address),
}

#[contractevent]
pub struct Proposed {
    #[topic]
    pub market_id: u64,
    pub creator: Address,
    pub asset: Symbol,
    pub strike: i128,
    pub expiry: u64,
}

#[contractevent]
pub struct Predicted {
    #[topic]
    pub market_id: u64,
    #[topic]
    pub owner: Address,
    pub agent: Option<Address>,
    pub side: Side,
    pub amount: i128,
}

#[contractevent]
pub struct Settled {
    #[topic]
    pub market_id: u64,
    pub status: Status,
    pub price: i128,
    pub fee: i128,
}

#[contractevent]
pub struct Claimed {
    #[topic]
    pub market_id: u64,
    #[topic]
    pub owner: Address,
    pub payout: i128,
}

fn address(env: &Env, key: Key) -> Address {
    env.storage().instance().get(&key).unwrap()
}

fn config(env: &Env) -> MarketConfig {
    env.storage().instance().get(&Key::Config).unwrap()
}

fn open_count(env: &Env) -> u32 {
    env.storage().instance().get(&Key::OpenCount).unwrap_or(0)
}

fn load(env: &Env, market_id: u64) -> Result<Market, Error> {
    env.storage()
        .persistent()
        .get(&Key::Market(market_id))
        .ok_or(Error::NotFound)
}

fn save(env: &Env, market: &Market) {
    let key = Key::Market(market.id);
    env.storage().persistent().set(&key, market);
    bump_persistent(env, &key);
}

fn ensure_open_for_predictions(env: &Env, market: &Market) -> Result<(), Error> {
    if PredictionMarket::paused(env) {
        return Err(Error::Paused);
    }
    if market.status != Status::Open || env.ledger().timestamp() >= market.close_at {
        return Err(Error::BettingClosed);
    }
    Ok(())
}

fn record_stake(
    env: &Env,
    mut market: Market,
    owner: Address,
    agent: Option<Address>,
    side: Side,
    amount: i128,
) {
    let key = Key::Stake(market.id, owner.clone());
    let mut stake: Stake = env.storage().persistent().get(&key).unwrap_or_default();
    match side {
        Side::Yes => {
            stake.yes += amount;
            market.yes_pool += amount;
        }
        Side::No => {
            stake.no += amount;
            market.no_pool += amount;
        }
    }
    env.storage().persistent().set(&key, &stake);
    bump_persistent(env, &key);
    save(env, &market);
    bump_instance(env);
    Predicted {
        market_id: market.id,
        owner,
        agent,
        side,
        amount,
    }
    .publish(env);
}

fn strike_in_band(strike: i128, price: i128, band_bps: i128) -> bool {
    strike > 0 && (strike - price).abs() * BPS <= band_bps * price
}

fn close(env: &Env, mut market: Market, status: Status, price: i128) -> Market {
    let voucher = VoucherClient::new(env, &address(env, Key::Voucher));
    if let Status::Resolved(side) = status {
        let losing = if side == Side::Yes {
            market.no_pool
        } else {
            market.yes_pool
        };
        market.fee = losing * config(env).fee_bps / BPS;
        if market.fee > 0 {
            voucher.burn(&env.current_contract_address(), &market.fee);
        }
    }
    if market.bond > 0 {
        voucher.transfer(
            &env.current_contract_address(),
            &market.creator,
            &market.bond,
        );
    }
    market.status = status.clone();
    market.settle_price = price;
    save(env, &market);
    env.storage()
        .instance()
        .set(&Key::OpenCount, &open_count(env).saturating_sub(1));
    Settled {
        market_id: market.id,
        status,
        price,
        fee: market.fee,
    }
    .publish(env);
    market
}

pub fn payout_for(market: &Market, stake: &Stake) -> i128 {
    match market.status {
        Status::Open => 0,
        Status::Void => stake.yes + stake.no,
        Status::Resolved(side) => {
            let (mine, winning, losing) = match side {
                Side::Yes => (stake.yes, market.yes_pool, market.no_pool),
                Side::No => (stake.no, market.no_pool, market.yes_pool),
            };
            if mine == 0 || winning == 0 {
                return 0;
            }
            mine + mine * (losing - market.fee) / winning
        }
    }
}

#[contract]
pub struct PredictionMarket;

#[contractimpl]
impl PredictionMarket {
    pub fn __constructor(
        env: &Env,
        admin: Address,
        voucher: Address,
        mandate: Address,
        rationale: Address,
        guard: Address,
        keeper: Address,
        config: MarketConfig,
    ) {
        let storage = env.storage().instance();
        storage.set(&Key::Admin, &admin);
        storage.set(&Key::Voucher, &voucher);
        storage.set(&Key::Mandate, &mandate);
        storage.set(&Key::Rationale, &rationale);
        storage.set(&Key::Guard, &guard);
        storage.set(&Key::Keeper, &keeper);
        storage.set(&Key::Config, &config);
    }

    pub fn set_config(env: &Env, config: MarketConfig) {
        address(env, Key::Admin).require_auth();
        env.storage().instance().set(&Key::Config, &config);
    }

    pub fn config(env: &Env) -> MarketConfig {
        config(env)
    }

    pub fn paused(env: &Env) -> bool {
        env.storage().instance().get(&Key::Paused).unwrap_or(false)
    }

    pub fn pause_new(env: &Env, caller: Address) -> Result<(), Error> {
        caller.require_auth();
        if caller != address(env, Key::Keeper) && caller != address(env, Key::Admin) {
            return Err(Error::Unauthorized);
        }
        env.storage().instance().set(&Key::Paused, &true);
        Ok(())
    }

    pub fn unpause(env: &Env) {
        address(env, Key::Admin).require_auth();
        env.storage().instance().set(&Key::Paused, &false);
    }

    pub fn market_count(env: &Env) -> u64 {
        env.storage().instance().get(&Key::NextId).unwrap_or(0)
    }

    pub fn open_markets(env: &Env) -> u32 {
        open_count(env)
    }

    pub fn get_market(env: &Env, market_id: u64) -> Result<Market, Error> {
        load(env, market_id)
    }

    pub fn stake(env: &Env, market_id: u64, owner: Address) -> Stake {
        env.storage()
            .persistent()
            .get(&Key::Stake(market_id, owner))
            .unwrap_or_default()
    }

    pub fn propose(
        env: &Env,
        creator: Address,
        asset: Symbol,
        strike: i128,
        expiry: u64,
    ) -> Result<u64, Error> {
        creator.require_auth();
        if Self::paused(env) {
            return Err(Error::Paused);
        }
        let config = config(env);
        let guard = GuardClient::new(env, &address(env, Key::Guard));
        let now = env.ledger().timestamp();
        let duration = expiry.saturating_sub(now);
        let resolvable = guard.is_supported(&asset)
            && duration >= config.min_duration
            && duration <= config.max_duration
            && open_count(env) < config.max_open;
        if !resolvable {
            return Err(Error::MarketNotResolvable);
        }
        let price = lift(
            guard.try_get_guarded_price(&asset, &now),
            Error::MarketNotResolvable,
        )
        .map_err(|_| Error::MarketNotResolvable)?;
        if !strike_in_band(strike, price.price, config.strike_band_bps) {
            return Err(Error::MarketNotResolvable);
        }
        if config.bond > 0 {
            let voucher = VoucherClient::new(env, &address(env, Key::Voucher));
            if voucher.balance(&creator) < config.bond {
                return Err(Error::InsufficientVouchers);
            }
            voucher.transfer(&creator, &env.current_contract_address(), &config.bond);
        }

        let id = Self::market_count(env) + 1;
        let market = Market {
            id,
            creator: creator.clone(),
            asset: asset.clone(),
            strike,
            expiry,
            close_at: expiry - config.close_before,
            yes_pool: 0,
            no_pool: 0,
            status: Status::Open,
            settle_price: 0,
            bond: config.bond,
            fee: 0,
        };
        save(env, &market);
        env.storage().instance().set(&Key::NextId, &id);
        env.storage()
            .instance()
            .set(&Key::OpenCount, &(open_count(env) + 1));
        bump_instance(env);
        Proposed {
            market_id: id,
            creator,
            asset,
            strike,
            expiry,
        }
        .publish(env);
        Ok(id)
    }

    pub fn predict(
        env: &Env,
        from: Address,
        market_id: u64,
        side: Side,
        amount: i128,
    ) -> Result<(), Error> {
        from.require_auth();
        let market = load(env, market_id)?;
        ensure_open_for_predictions(env, &market)?;
        if amount <= 0 {
            return Err(Error::InvalidAmount);
        }
        let voucher = VoucherClient::new(env, &address(env, Key::Voucher));
        if voucher.balance(&from) < amount {
            return Err(Error::InsufficientVouchers);
        }
        voucher.transfer(&from, &env.current_contract_address(), &amount);
        record_stake(env, market, from, None, side, amount);
        Ok(())
    }

    pub fn predict_for(
        env: &Env,
        agent: Address,
        owner: Address,
        market_id: u64,
        side: Side,
        amount: i128,
        rationale_hash: BytesN<32>,
    ) -> Result<(), Error> {
        agent.require_auth();
        let market = load(env, market_id)?;
        ensure_open_for_predictions(env, &market)?;
        if amount <= 0 {
            return Err(Error::InvalidAmount);
        }
        let rationale = RationaleClient::new(env, &address(env, Key::Rationale));
        lift(
            rationale.try_consume(&agent, &rationale_hash),
            Error::MissingRationale,
        )?;
        let mandate = MandateClient::new(env, &address(env, Key::Mandate));
        lift(
            mandate.try_check_and_record(
                &owner,
                &agent,
                &market.asset,
                &market_id,
                &amount,
                &market.expiry,
            ),
            Error::MandateExceeded,
        )?;
        let voucher = VoucherClient::new(env, &address(env, Key::Voucher));
        if voucher.balance(&owner) < amount {
            return Err(Error::InsufficientVouchers);
        }
        voucher.pull(&owner, &amount);
        record_stake(env, market, owner, Some(agent), side, amount);
        Ok(())
    }

    pub fn resolve(env: &Env, market_id: u64) -> Result<Status, Error> {
        let market = load(env, market_id)?;
        if market.status != Status::Open {
            return Err(Error::AlreadyClosed);
        }
        let config = config(env);
        let now = env.ledger().timestamp();
        if now < market.expiry + config.resolve_delay {
            return Err(Error::TooEarly);
        }
        if market.yes_pool == 0 || market.no_pool == 0 {
            return Ok(close(env, market, Status::Void, 0).status);
        }
        let guard = GuardClient::new(env, &address(env, Key::Guard));
        match lift(
            guard.try_get_guarded_price(&market.asset, &market.expiry),
            Error::NoPrice,
        ) {
            Ok(price) => {
                let side = if price.price > market.strike {
                    Side::Yes
                } else {
                    Side::No
                };
                Ok(close(env, market, Status::Resolved(side), price.price).status)
            }
            Err(_) if now >= market.expiry + config.void_after => {
                Ok(close(env, market, Status::Void, 0).status)
            }
            Err(error) => Err(error),
        }
    }

    pub fn claim(env: &Env, market_id: u64, owner: Address) -> Result<i128, Error> {
        let market = load(env, market_id)?;
        if market.status == Status::Open {
            return Err(Error::TooEarly);
        }
        let key = Key::Stake(market_id, owner.clone());
        let stake: Stake = env
            .storage()
            .persistent()
            .get(&key)
            .ok_or(Error::NothingToClaim)?;
        let payout = payout_for(&market, &stake);
        env.storage().persistent().remove(&key);
        if payout == 0 {
            return Err(Error::NothingToClaim);
        }
        VoucherClient::new(env, &address(env, Key::Voucher)).transfer(
            &env.current_contract_address(),
            &owner,
            &payout,
        );
        Claimed {
            market_id,
            owner,
            payout,
        }
        .publish(env);
        Ok(payout)
    }
}
