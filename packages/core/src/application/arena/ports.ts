import type {
  Account,
  AgentActivity,
  AgentProfile,
  DailyPoint,
  Market,
  Prediction,
  Solvency,
} from "../../domain/arena/arena";

export interface ArenaRepository {
  listMarkets(): Promise<readonly Market[]>;
  getMarket(id: string): Promise<Market | undefined>;
  listPredictions(marketId: string): Promise<readonly Prediction[]>;
  listAgents(): Promise<readonly AgentProfile[]>;
  getAccount(): Promise<Account>;
  listActivity(agentId: string): Promise<readonly AgentActivity[]>;
  listRecentPredictions(): Promise<readonly Prediction[]>;
  getSolvency(): Promise<Solvency>;
  listVoucherHistory(): Promise<readonly DailyPoint[]>;
}
