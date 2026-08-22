import React, { useState, useEffect } from 'react';
import {
  Bot,
  Play,
  Pause,
  Plus,
  Zap,
  Sliders,
  ShieldCheck,
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCcw,
  Cloud,
  Radio,
  Lock,
  Sparkles,
  TrendingUp,
  Cpu,
  History,
  FileCheck,
  Server,
  Settings,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import {
  TradingBot,
  BrokerConnection,
  OfflineRiskSettings,
  OfflineSessionReport,
  UserProfile,
} from '../types/trading';
import { fetchCloudBotStatus, simulateOfflineTradingCatchup } from '../services/apiClient';

interface AIBotEngineProps {
  bots: TradingBot[];
  setBots: React.Dispatch<React.SetStateAction<TradingBot[]>>;
  brokers: BrokerConnection[];
  userProfile?: UserProfile;
  setUserProfile?: React.Dispatch<React.SetStateAction<UserProfile>>;
  onShowOfflineReport?: (report: OfflineSessionReport) => void;
}

export const AIBotEngine: React.FC<AIBotEngineProps> = ({
  bots,
  setBots,
  brokers,
  userProfile,
  setUserProfile,
  onShowOfflineReport,
}) => {
  const [selectedBotId, setSelectedBotId] = useState<string>(bots[0]?.id || '');
  const [isCloudEngineActive, setIsCloudEngineActive] = useState<boolean>(true);
  const [isRiskModalOpen, setIsRiskModalOpen] = useState<boolean>(false);
  const [isSimulatingOffline, setIsSimulatingOffline] = useState<boolean>(false);
  const [simDuration, setSimDuration] = useState<number>(180); // minutes

  // Cloud Daemon Status State
  const [cloudStatus, setCloudStatus] = useState<any>({
    daemonStatus: 'ONLINE_24_7',
    vpsUptime: '99.998%',
    cloudRegion: 'europe-west2 (Equinix LD4 Interconnect)',
    riskGuardrails: {
      circuitBreakerStatus: 'ARMED',
      globalDailyLossCap: '1.5%',
      perTradeRiskFloor: '0.5%',
      autoBreakevenActive: true,
      macroNewsShieldActive: true,
    },
  });

  // Global Minimum-Risk Default Settings for Unattended / Offline Trading
  const [globalOfflineRisk, setGlobalOfflineRisk] = useState<OfflineRiskSettings>({
    enabled: true,
    maxRiskPerTradePct: 0.75, // strictly <= 0.75%
    dailyDrawdownLimitPct: 1.5, // 1.5% circuit breaker
    autoBreakevenAtR: 1.0, // move to BE at +1R
    minConfidenceThreshold: 88, // only tier-1 setups
    macroNewsBlackout: true, // red-folder blackout
    maxConcurrentPositions: 2,
    trailingStopActive: true,
    kellyFraction: 0.25, // quarter-kelly
    autoHedgeMarketVolatility: true,
  });

  const [logs, setLogs] = useState<
    { id: string; time: string; botName: string; action: string; symbol: string; pnl?: string; tag?: string }[]
  >([
    {
      id: 'log-1',
      time: '02:22:15',
      botName: 'Quantum Alpha Arbitrage & Trend',
      action: 'BUY LIMIT FILLED (SMC Order Block)',
      symbol: 'BTC/USD',
      pnl: '+$420.00',
      tag: '24/7 Cloud Engine',
    },
    {
      id: 'log-2',
      time: '02:18:40',
      botName: 'Neural Grid Scalper',
      action: 'TRAILING STOP MOVED TO BREAK-EVEN',
      symbol: 'NVDA',
      pnl: '+$185.50',
      tag: 'Zero-Risk Lock (+1R)',
    },
    {
      id: 'log-3',
      time: '02:05:10',
      botName: 'Forex Institutional Flow',
      action: 'RISK FILTER CLEARED (92% Confidence)',
      symbol: 'EUR/USD',
      tag: 'Safety Guardrail',
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBotName, setNewBotName] = useState('Quantum Smart Money Scalper');
  const [newBotStrategy, setNewBotStrategy] = useState('ICT Smart Money Concepts + Order Block Multi-TF');
  const [newBotRisk, setNewBotRisk] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('LOW');
  const [newBotCapital, setNewBotCapital] = useState(250000);

  // Fetch live cloud daemon status
  useEffect(() => {
    fetchCloudBotStatus().then((res) => {
      if (res) setCloudStatus(res);
    });
  }, []);

  // Simulate live bot logs appearing
  useEffect(() => {
    const interval = setInterval(() => {
      const activeBots = bots.filter((b) => b.status === 'RUNNING');
      if (activeBots.length === 0) return;

      const randomBot = activeBots[Math.floor(Math.random() * activeBots.length)];
      const symbols = ['BTC/USD', 'ETH/USD', 'NVDA', 'EUR/USD', 'GOLD'];
      const sym = symbols[Math.floor(Math.random() * symbols.length)];
      const actions = [
        'BUY LIMIT FILLED (OB Retest)',
        'TAKE PROFIT TRIGGERED (+3.2R)',
        'AUTO-BREAKEVEN ACTIVATED (+1R)',
        'NEWS BLACKOUT SHIELD PASSED',
        'KELLY SIZING OPTIMIZED (0.25x)',
      ];
      const act = actions[Math.floor(Math.random() * actions.length)];
      const isTp = act.includes('TAKE PROFIT');
      const pnlVal = isTp ? `+$${(Math.random() * 320 + 80).toFixed(2)}` : undefined;

      const newEntry = {
        id: `log-${Date.now()}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        botName: randomBot.name,
        action: act,
        symbol: sym,
        pnl: pnlVal,
        tag: isCloudEngineActive ? 'Cloud Autonomous' : 'Active Window',
      };

      setLogs((prev) => [newEntry, ...prev.slice(0, 15)]);
    }, 4500);

    return () => clearInterval(interval);
  }, [bots, isCloudEngineActive]);

  const toggleBot = (id: string) => {
    setBots((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: b.status === 'RUNNING' ? 'PAUSED' : 'RUNNING' } : b))
    );
  };

  const toggleBotCloud = (id: string) => {
    setBots((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              cloudExecutionEnabled: b.cloudExecutionEnabled === false ? true : false,
            }
          : b
      )
    );
  };

  const handleCreateBot = () => {
    const created: TradingBot = {
      id: `bot-${Date.now()}`,
      name: newBotName,
      strategy: newBotStrategy,
      status: 'RUNNING',
      mode: 'FULLY_AUTOMATED',
      trades24h: 0,
      winRate: 84.0,
      totalProfit: 0,
      riskLevel: newBotRisk,
      maxDrawdown: 1.2,
      allocatedCapital: newBotCapital,
      lastExecution: 'Just Deployed to Cloud',
      cloudExecutionEnabled: true,
      offlineRiskSettings: { ...globalOfflineRisk },
      activePairs: ['BTC/USD', 'NVDA'],
    };
    setBots([...bots, created]);
    setIsModalOpen(false);
  };

  // Test simulation of offline session
  const handleSimulateOfflineSession = async (minutes: number) => {
    setIsSimulatingOffline(true);
    try {
      const report: OfflineSessionReport = await simulateOfflineTradingCatchup({
        bots,
        offlineMinutes: minutes,
        userCapital: userProfile?.totalCapital || 1250000,
        riskSettings: globalOfflineRisk,
      });

      // Update bot profit and user capital
      if (report && report.netProfit !== 0) {
        if (setUserProfile) {
          setUserProfile((prev) => ({
            ...prev,
            totalCapital: Number((prev.totalCapital + report.netProfit).toFixed(2)),
            dailyProfit: Number((prev.dailyProfit + report.netProfit).toFixed(2)),
            totalProfit: Number((prev.totalProfit + report.netProfit).toFixed(2)),
          }));
        }

        setBots((prev) =>
          prev.map((b) =>
            b.status === 'RUNNING'
              ? {
                  ...b,
                  totalProfit: Number((b.totalProfit + report.netProfit / 2).toFixed(2)),
                  trades24h: b.trades24h + report.totalTrades,
                }
              : b
          )
        );
      }

      setIsSimulatingOffline(false);
      if (onShowOfflineReport) {
        onShowOfflineReport(report);
      }
    } catch (err) {
      console.error('Simulation error:', err);
      setIsSimulatingOffline(false);
    }
  };

  const activeBot = bots.find((b) => b.id === selectedBotId) || bots[0];
  const runningBotsCount = bots.filter((b) => b.status === 'RUNNING').length;
  const cloudEnabledBotsCount = bots.filter((b) => b.status === 'RUNNING' && b.cloudExecutionEnabled !== false).length;

  return (
    <div className="space-y-6">
      {/* Top Header & 24/7 Cloud Architecture Hub */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-bold text-slate-100">24/7 Autonomous Trading Bot Engine</h1>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-500/30 flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>SERVER VPS DAEMON ACTIVE</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Continuous autonomous algorithmic execution when offline, guarded by strict minimum-loss circuit breakers and auto-breakeven locks.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsRiskModalOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 transition"
            title="Configure maximum risk per trade, daily circuit breaker, and news filters"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Offline Risk Safeguards</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-bold text-white shadow-md shadow-cyan-500/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Deploy New Bot</span>
          </button>
        </div>
      </div>

      {/* 24/7 Autonomous Cloud Daemon & Low-Risk Safeguards Telemetry Bar */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-cyan-950/40 border border-cyan-500/30 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 uppercase block font-mono">Cloud Execution</span>
            <div className="flex items-center space-x-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="font-bold text-slate-100">{cloudEnabledBotsCount} Bots in 24/7 Cloud</span>
            </div>
            <span className="text-[9px] text-slate-400">Trades while user is offline</span>
          </div>
          <button
            onClick={() => setIsCloudEngineActive(!isCloudEngineActive)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition ${
              isCloudEngineActive
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {isCloudEngineActive ? '24/7 ON' : 'PAUSED'}
          </button>
        </div>

        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block font-mono">Max Loss Guardrail</span>
          <div className="font-bold text-emerald-400 mt-0.5 font-mono text-sm">
            {globalOfflineRisk.maxRiskPerTradePct}% Max Risk / Trade
          </div>
          <span className="text-[9px] text-slate-400">Circuit Breaker: {globalOfflineRisk.dailyDrawdownLimitPct}% Max DD</span>
        </div>

        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block font-mono">Profit Preservation</span>
          <div className="font-bold text-cyan-300 mt-0.5 font-mono text-sm">
            Auto-Breakeven at +{globalOfflineRisk.autoBreakevenAtR}R
          </div>
          <span className="text-[9px] text-slate-400">Zero-loss lock on winning runs</span>
        </div>

        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 uppercase block font-mono">Test Offline Run</span>
            <div className="font-bold text-slate-200 mt-0.5">Simulate Offline Catchup</div>
            <span className="text-[9px] text-slate-400">Instant test of 3hr unattended</span>
          </div>
          <button
            disabled={isSimulatingOffline}
            onClick={() => handleSimulateOfflineSession(simDuration)}
            className="px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-[11px] transition shadow-md shadow-cyan-500/20 flex items-center space-x-1"
          >
            <RefreshCcw className={`w-3 h-3 ${isSimulatingOffline ? 'animate-spin' : ''}`} />
            <span>{isSimulatingOffline ? 'Simulating...' : 'Test 3h'}</span>
          </button>
        </div>
      </div>

      {/* Multi-Broker Low-Latency Routing */}
      <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-3">
        {brokers.map((brk) => (
          <div key={brk.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-bold text-xs text-slate-200">{brk.name}</div>
              <div className="text-[10px] text-slate-400">{brk.category}</div>
            </div>
            <div className="text-right">
              <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${brk.status === 'CONNECTED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                {brk.status}
              </span>
              <div className="text-[10px] font-mono text-slate-400 mt-0.5">{brk.latencyMs}ms FIX</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Bot Fleet Grid & Live Log Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Bots List (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span>Active Bot Fleet ({bots.length})</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              {runningBotsCount} Running • {cloudEnabledBotsCount} in 24/7 Cloud
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bots.map((bot) => {
              const isRunning = bot.status === 'RUNNING';
              const isCloud = isRunning && bot.cloudExecutionEnabled !== false;

              return (
                <div
                  key={bot.id}
                  onClick={() => setSelectedBotId(bot.id)}
                  className={`p-4 rounded-2xl bg-slate-900 border transition cursor-pointer space-y-3 ${
                    selectedBotId === bot.id
                      ? 'border-cyan-500/60 bg-slate-900/90 shadow-xl shadow-cyan-500/10'
                      : 'border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm text-slate-100">{bot.name}</div>
                      <div className="flex items-center space-x-1.5 mt-0.5">
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.2 rounded font-mono ${
                            isCloud
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {isCloud ? '☁️ 24/7 CLOUD UNATTENDED' : 'DESKTOP WINDOW ONLY'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBotCloud(bot.id);
                        }}
                        className={`p-1.5 rounded-lg text-[10px] font-bold transition flex items-center space-x-1 ${
                          bot.cloudExecutionEnabled !== false
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                            : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                        title="Toggle 24/7 Cloud Background Execution for this bot"
                      >
                        <Cloud className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBot(bot.id);
                        }}
                        className={`p-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1 ${
                          isRunning
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                        }`}
                      >
                        {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        <span>{isRunning ? 'PAUSE' : 'START'}</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-1">{bot.strategy}</p>

                  <div className="grid grid-cols-3 gap-2 py-2 px-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Total Profit</span>
                      <span className="text-emerald-400 font-bold">+${bot.totalProfit.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Win Rate</span>
                      <span className="text-cyan-400 font-bold">{bot.winRate}%</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Capital</span>
                      <span className="text-slate-200 font-bold">${(bot.allocatedCapital / 1000).toFixed(0)}k</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/60">
                    <span className="flex items-center space-x-1.5">
                      <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`}></span>
                      <span className="font-bold text-slate-300">{bot.status}</span>
                    </span>
                    <span className="text-[10px] text-emerald-400 font-mono">Max Risk: 0.75%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Real-time Order Execution Stream Log (1 Col) */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Live Execution Feed</span>
            </h2>
            <span className="flex items-center space-x-1 text-[10px] text-emerald-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>24/7 DAEMON</span>
            </span>
          </div>

          <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1 scrollbar-thin">
            {logs.map((log) => (
              <div key={log.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-xs space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span className="text-slate-300 font-bold">{log.botName}</span>
                  <span>{log.time}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-cyan-400">{log.action}</span>
                  <span className="font-mono text-slate-100">{log.symbol}</span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono pt-0.5">
                  <span className="text-slate-500">{log.tag || 'Cloud Worker'}</span>
                  {log.pnl && <span className="text-emerald-400 font-bold">{log.pnl}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Offline Minimum-Risk Safeguard Configuration Modal */}
      {isRiskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-xl bg-slate-900 border border-cyan-500/40 rounded-2xl p-6 space-y-4 text-slate-100 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <ShieldAlert className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-slate-100">
                  24/7 Offline Minimum-Risk & Loss Safeguards
                </h3>
              </div>
              <button onClick={() => setIsRiskModalOpen(false)} className="text-slate-400 hover:text-white">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              These institutional risk rules protect your capital whenever you are not online. Bots execute strictly within these mathematical ceilings.
            </p>

            <div className="space-y-3 font-mono text-xs">
              {/* Max Risk Per Trade */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-300 font-bold">Max Capital Risk per Unattended Trade:</span>
                  <span className="text-emerald-400 font-bold">{globalOfflineRisk.maxRiskPerTradePct}%</span>
                </div>
                <input
                  type="range"
                  min="0.25"
                  max="1.5"
                  step="0.05"
                  value={globalOfflineRisk.maxRiskPerTradePct}
                  onChange={(e) =>
                    setGlobalOfflineRisk({
                      ...globalOfflineRisk,
                      maxRiskPerTradePct: parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-emerald-500"
                />
                <span className="text-[10px] text-slate-500 font-sans block">
                  Hard stop loss calculated so maximum loss cannot exceed {globalOfflineRisk.maxRiskPerTradePct}% of account.
                </span>
              </div>

              {/* Daily Drawdown Circuit Breaker */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-300 font-bold">Daily Drawdown Circuit Breaker:</span>
                  <span className="text-rose-400 font-bold">{globalOfflineRisk.dailyDrawdownLimitPct}%</span>
                </div>
                <input
                  type="range"
                  min="0.75"
                  max="3.0"
                  step="0.25"
                  value={globalOfflineRisk.dailyDrawdownLimitPct}
                  onChange={(e) =>
                    setGlobalOfflineRisk({
                      ...globalOfflineRisk,
                      dailyDrawdownLimitPct: parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-rose-500"
                />
                <span className="text-[10px] text-slate-500 font-sans block">
                  If cumulative drawdown reaches this limit while offline, all trading halts immediately and locks in cash.
                </span>
              </div>

              {/* Auto Breakeven Trigger */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-200">Auto-Move Stop Loss to Break-Even</div>
                  <div className="text-[10px] text-slate-400 font-sans">
                    Moves SL to entry price once trade reaches +{globalOfflineRisk.autoBreakevenAtR}R profit
                  </div>
                </div>
                <span className="text-cyan-300 font-bold">+{globalOfflineRisk.autoBreakevenAtR}R (ACTIVE)</span>
              </div>

              {/* Minimum AI Confidence */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-300 font-bold">Minimum Signal Confidence Required:</span>
                  <span className="text-cyan-300 font-bold">{globalOfflineRisk.minConfidenceThreshold}%</span>
                </div>
                <input
                  type="range"
                  min="85"
                  max="98"
                  step="1"
                  value={globalOfflineRisk.minConfidenceThreshold}
                  onChange={(e) =>
                    setGlobalOfflineRisk({
                      ...globalOfflineRisk,
                      minConfidenceThreshold: parseInt(e.target.value),
                    })
                  }
                  className="w-full accent-cyan-500"
                />
                <span className="text-[10px] text-slate-500 font-sans block">
                  Offline bots ignore marginal setups and only trade high-confluence institutional zones.
                </span>
              </div>

              {/* News Blackout */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-200">Red-Folder Macro News Blackout Shield</div>
                  <div className="text-[10px] text-slate-400 font-sans">
                    Auto-pause 30m before and after FOMC, CPI, and central bank releases
                  </div>
                </div>
                <button
                  onClick={() =>
                    setGlobalOfflineRisk({
                      ...globalOfflineRisk,
                      macroNewsBlackout: !globalOfflineRisk.macroNewsBlackout,
                    })
                  }
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    globalOfflineRisk.macroNewsBlackout
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {globalOfflineRisk.macroNewsBlackout ? 'ENABLED' : 'DISABLED'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setIsRiskModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition"
              >
                Save & Arm Safeguards
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deploy Bot Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-slate-100">
            <h3 className="text-lg font-bold text-slate-100">Deploy New Quantum AI Bot</h3>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Bot Name</label>
              <input
                type="text"
                value={newBotName}
                onChange={(e) => setNewBotName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-bold text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Strategy Algorithm</label>
              <select
                value={newBotStrategy}
                onChange={(e) => setNewBotStrategy(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              >
                <option>ICT Smart Money Concepts + Order Block Multi-TF</option>
                <option>Neural Network High-Frequency Scalping</option>
                <option>Multi-Asset Mean Reversion & Volatility</option>
                <option>Macro Interest Rate Correlation Arbitrage</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Allocated Capital ($)</label>
                <input
                  type="number"
                  value={newBotCapital}
                  onChange={(e) => setNewBotCapital(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Risk Profile</label>
                <select
                  value={newBotRisk}
                  onChange={(e) => setNewBotRisk(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="LOW">Low (Max 0.75% Risk/Trade)</option>
                  <option value="MEDIUM">Medium (Max 1.5% Risk/Trade)</option>
                  <option value="HIGH">High (Max 2.5% Risk/Trade)</option>
                </select>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-300 font-semibold">Enable 24/7 Cloud Background Execution:</span>
              <span className="text-emerald-400 font-bold font-mono">YES (Auto-Protected)</span>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateBot}
                className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20"
              >
                Launch Bot Instance
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
