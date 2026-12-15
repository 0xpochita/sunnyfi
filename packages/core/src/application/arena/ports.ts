import type {
  Account,
  AgentActivity,
  AgentProfile,
  Market,
  Prediction,
  Solvency,
} from "../../domain/arena/arena";

export interface ArenaRepository {
  listMarkets(): Promise<readonly Market[]>;
  getMarket(id: string): Promise<Market | undefined>;
  listPredictions(marketId: string): Promise<readonly Prediction[]>;
  listAgents(): Promise<readonly AgentProfile[]>;
  getAccount(owner: string | undefined): Promise<Account>;
  listActivity(owner: string | undefined): Promise<readonly AgentActivity[]>;
  listRecentPredictions(): Promise<readonly Prediction[]>;
  getSolvency(): Promise<Solvency>;
}
