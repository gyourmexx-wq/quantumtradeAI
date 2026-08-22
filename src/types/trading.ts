export type AssetCategory = 'crypto' | 'stocks' | 'forex' | 'commodities' | 'indices';

export interface OrderBookLevel {
  price: number;
  amount: number;
  total: number;
}

export interface Candle {
  time: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  orderBlock?: 'BULLISH_OB' | 'BEARISH_OB' | 'FVG' | 'LIQUIDITY_SWEEP';
}

export interface Asset {
  symbol: string;
  name: string;
  category: AssetCategory;
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: string;
  marketCap: string;
  sparkline: number[];
  rsi: number;
  macd: string;
  trend: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
}

export interface Position {
  id: string;
  symbol: string;
  assetType: AssetCategory;
  type: 'LONG' | 'SHORT';
  entryPrice: number;
  currentPrice: number;
  size: number;
  leverage: number;
  pnl: number;
  pnlPercent: number;
  stopLoss: number;
  takeProfit: number;
  botId?: string;
  openTime: string;
}

export interface AISignal {
  id: string;
  symbol: string;
  assetType: AssetCategory;
  type: 'BUY' | 'SELL';
  confidence: number;
  timeframe: string;
  entry: number;
  stopLoss: number;
  takeProfit: number;
  target2?: number;
  riskReward: string;
  status: 'ACTIVE' | 'EXECUTED' | 'EXPIRED';
  reasoning: string;
  orderBlockType?: string;
  timestamp: string;
}

export interface OfflineRiskSettings {
  enabled: boolean;
  maxRiskPerTradePct: number; // e.g. 0.5% - 1.0% (strict low-risk)
  dailyDrawdownLimitPct: number; // e.g. 1.5% - 2.0% circuit breaker
  autoBreakevenAtR: number; // e.g. move to break-even after +1.0R
  minConfidenceThreshold: number; // e.g. 88%+ required for unattended trades
  macroNewsBlackout: boolean; // pause 30m before/after high-impact events
  maxConcurrentPositions: number; // max 1-3 positions while offline
  trailingStopActive: boolean; // dynamic profit preservation lock
  kellyFraction: number; // fractional Kelly (0.25 = quarter Kelly for safety)
  autoHedgeMarketVolatility: boolean; // hedge tail risk during sudden market drops
}

export interface OfflineTradeExecution {
  id: string;
  botId: string;
  botName: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  entryPrice: number;
  exitPrice: number;
  size: number;
  pnl: number;
  pnlPercent: number;
  executedAt: string;
  closedAt: string;
  reason: 'TAKE_PROFIT' | 'STOP_LOSS' | 'BREAK_EVEN_TRAIL' | 'CIRCUIT_BREAKER' | 'NEWS_DEFENSE';
  riskRatio: string;
  confidence: number;
}

export interface OfflineSessionReport {
  id: string;
  sessionStartTime: string;
  sessionEndTime: string;
  offlineDurationMinutes: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakEvenTrades: number;
  netProfit: number;
  maxDrawdownReachedPct: number;
  circuitBreakerTriggered: boolean;
  trades: OfflineTradeExecution[];
  safetySummary: string;
  capitalProtectedPct: number;
}

export interface TradingBot {
  id: string;
  name: string;
  strategy: string;
  status: 'RUNNING' | 'PAUSED' | 'STOPPED';
  mode: 'FULLY_AUTOMATED' | 'SEMI_AUTOMATED' | 'MANUAL_CONFIRM';
  trades24h: number;
  winRate: number;
  totalProfit: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  maxDrawdown: number;
  allocatedCapital: number;
  lastExecution?: string;
  cloudExecutionEnabled?: boolean;
  offlineRiskSettings?: OfflineRiskSettings;
  activePairs?: string[];
}

export interface StrategyCondition {
  indicator: string;
  operator: string;
  value: string;
}

export interface CustomStrategy {
  id: string;
  name: string;
  targetAsset: string;
  timeframe: string;
  conditions: StrategyCondition[];
  action: 'BUY' | 'SELL';
  riskReward: string;
  winRate: number;
  status: 'ACTIVE' | 'DRAFT';
  author?: string;
  downloads?: number;
  price?: string;
}

export interface BacktestResult {
  strategyName: string;
  asset: string;
  timeframe: string;
  period: string;
  initialBalance: number;
  finalBalance: number;
  netProfit: number;
  netProfitPercent: number;
  winRate: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  maxDrawdown: number;
  profitFactor: number;
  sharpeRatio: number;
  monthlyReturns: { month: string; returnPercent: number }[];
  equityCurve: { date: string; balance: number }[];
  aiSuggestions: string[];
}

export interface EconomicEvent {
  id: string;
  time: string;
  country: string;
  currency: string;
  title: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  actual?: string;
  forecast?: string;
  previous?: string;
  aiAnalysis?: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  source: string;
  time: string;
  category: string;
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  sentimentScore: number;
  summary: string;
  impactScore: number;
}

export interface TradeJournalEntry {
  id: string;
  date: string;
  symbol: string;
  type: 'LONG' | 'SHORT';
  entryPrice: number;
  exitPrice: number;
  pnl: number;
  pnlPercent: number;
  emotion: 'CALM' | 'DISCIPLINED' | 'ANXIOUS' | 'FOMO';
  notes: string;
  aiGrade: 'A+' | 'A' | 'B' | 'C' | 'F';
  aiFeedback: string;
}

export interface UserProfile {
  name: string;
  email: string;
  tier: 'FREE' | 'PRO' | 'ELITE' | 'INSTITUTIONAL';
  riskTolerance: 'CONSERVATIVE' | 'MODERATE' | 'AGGRESSIVE';
  experience: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'INSTITUTIONAL';
  totalCapital: number;
  availableMargin: number;
  mfaEnabled: boolean;
  simulatedMode: boolean;
}

export interface BrokerConnection {
  id: string;
  name: string;
  category: 'Crypto' | 'Stocks' | 'Forex' | 'Multi-Asset';
  status: 'CONNECTED' | 'DISCONNECTED';
  apiConfigured: boolean;
  latencyMs: number;
}

export interface IntelligenceCheckItem {
  id: string;
  category: 'TECHNICAL' | 'MACRO_NEWS' | 'LIQUIDITY' | 'RISK_MGMT';
  title: string;
  status: 'PASSED' | 'WARNING' | 'FAILED' | 'ANALYZING';
  detail: string;
  value?: string;
  weight: number;
}

export interface PreTradeIntelligence {
  symbol: string;
  timestamp: string;
  compositeScore: number; // 0 to 100
  verdict: 'EXECUTE_APPROVED' | 'EXECUTE_WITH_CAUTION' | 'REJECT_RISK_HIGH';
  timeElapsedMs: number;
  technical: {
    htfTrend: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    ltfConfirmation: boolean;
    orderBlockStatus: string;
    rsiDivergence: string;
    volumeDelta: 'POSITIVE_EXPANSION' | 'NEGATIVE_EXHAUSTION' | 'NEUTRAL';
    smcScore: number;
  };
  macroNews: {
    newsSentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    sentimentScore: number;
    economicRiskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
    upcomingEvents: string[];
    headlineDrivers: string[];
  };
  liquidity: {
    estimatedSlippagePct: number;
    bidAskSpread: number;
    orderBookDepthStatus: 'DEEP_LIQUIDITY' | 'MODERATE' | 'THIN_SPREAD';
    optimalBroker: string;
    latencyMs: number;
  };
  risk: {
    recommendedPositionSize: number;
    recommendedLeverage: number;
    maxDrawdownImpactPct: number;
    kellyCriterionPct: number;
    marginRequired: number;
    riskRewardRatio: string;
  };
  checkItems: IntelligenceCheckItem[];
  riskWarnings: string[];
  suggestedOptimizations: {
    entry?: number;
    stopLoss?: number;
    takeProfit?: number;
    rationale: string;
  };
  executiveRationale: string;
}
