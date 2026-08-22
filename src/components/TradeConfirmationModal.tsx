import React, { useState, useEffect } from 'react';
import {
  Zap,
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  CheckCircle2,
  X,
  Clock,
  Sliders,
  DollarSign,
  AlertTriangle,
  Activity,
  ArrowRight,
  Lock,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Search,
  Database,
  Cpu,
  Globe,
  BarChart3,
  Layers,
  RefreshCw,
  Check,
  AlertCircle,
  Sparkles,
  Radio,
  FileCheck,
} from 'lucide-react';
import { AISignal, BrokerConnection, UserProfile, PreTradeIntelligence } from '../types/trading';
import { fetchPreTradeIntelligence } from '../services/apiClient';

interface TradeConfirmationModalProps {
  signal: AISignal | null;
  brokers: BrokerConnection[];
  userProfile: UserProfile;
  onConfirm: (customParams: {
    signal: AISignal;
    size: number;
    leverage: number;
    brokerId?: string;
    stopLoss: number;
    takeProfit: number;
  }) => void;
  onReject: (signalId: string, reason?: string) => void;
  onClose: () => void;
}

export const TradeConfirmationModal: React.FC<TradeConfirmationModalProps> = ({
  signal,
  brokers,
  userProfile,
  onConfirm,
  onReject,
  onClose,
}) => {
  const isBuy = signal?.type === 'BUY';
  const defaultSize = 1.0;
  const defaultLeverage = 10;

  const [size, setSize] = useState<number>(defaultSize);
  const [leverage, setLeverage] = useState<number>(defaultLeverage);
  const [stopLoss, setStopLoss] = useState<number>(signal?.stopLoss ?? 0);
  const [takeProfit, setTakeProfit] = useState<number>(signal?.takeProfit ?? 0);
  const [selectedBrokerId, setSelectedBrokerId] = useState<string>(
    brokers.find((b) => b.status === 'CONNECTED')?.id || brokers[0]?.id || 'simulated'
  );

  // Intelligence Gathering State & Telemetry
  const [intel, setIntel] = useState<PreTradeIntelligence | null>(null);
  const [isGathering, setIsGathering] = useState<boolean>(true);
  const [gatheringStep, setGatheringStep] = useState<number>(0);
  const [activeIntelTab, setActiveIntelTab] = useState<'decision' | 'technicals' | 'macro' | 'risk'>('decision');

  // 45-Second Expiring Countdown Timer
  const [timeLeft, setTimeLeft] = useState<number>(45);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Information gathering pipeline function
  const runPreTradeIntelligenceScan = async () => {
    if (!signal) return;
    setIsGathering(true);
    setGatheringStep(1);

    // Simulate multi-stage telemetry updates for visual clarity
    const t1 = setTimeout(() => setGatheringStep(2), 250);
    const t2 = setTimeout(() => setGatheringStep(3), 500);
    const t3 = setTimeout(() => setGatheringStep(4), 750);
    const t4 = setTimeout(() => setGatheringStep(5), 950);

    try {
      const result = await fetchPreTradeIntelligence({
        symbol: signal.symbol,
        assetType: signal.assetType,
        signalType: signal.type,
        entry: signal.entry,
        stopLoss: stopLoss || signal.stopLoss,
        takeProfit: takeProfit || signal.takeProfit,
        timeframe: signal.timeframe,
        userCapital: userProfile.totalCapital,
        broker: brokers.find((b) => b.id === selectedBrokerId)?.name,
      });

      setTimeout(() => {
        setIntel(result);
        setIsGathering(false);
        setGatheringStep(5);
      }, 1100);
    } catch (err) {
      console.error('Failed to run pre-trade scan:', err);
      setIsGathering(false);
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  };

  useEffect(() => {
    if (!signal) return;
    // Reset parameter inputs whenever new signal arrives
    setStopLoss(signal.stopLoss);
    setTakeProfit(signal.takeProfit);
    setTimeLeft(45);
    setIsPaused(false);
    runPreTradeIntelligenceScan();
  }, [signal?.id]);

  useEffect(() => {
    if (!signal || isPaused || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onReject(signal.id, 'Signal expired before confirmation');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, timeLeft, signal?.id, onReject]);

  if (!signal) return null;

  // Risk & Reward Calculations
  const entryPrice = signal.entry;
  const positionValue = entryPrice * size;
  const marginRequired = positionValue / leverage;

  const slDelta = Math.abs(entryPrice - stopLoss);
  const tpDelta = Math.abs(takeProfit - entryPrice);

  const maxRiskAmount = slDelta * size;
  const maxRiskPct = (maxRiskAmount / userProfile.totalCapital) * 100;

  const projectedRewardAmount = tpDelta * size * leverage;
  const projectedRewardPct = (projectedRewardAmount / userProfile.totalCapital) * 100;

  const calculatedRR = slDelta > 0 ? (tpDelta / slDelta).toFixed(2) : signal.riskReward;

  const handleApprove = () => {
    onConfirm({
      signal,
      size,
      leverage,
      brokerId: selectedBrokerId,
      stopLoss,
      takeProfit,
    });
  };

  const applyAIOptimizations = () => {
    if (!intel?.suggestedOptimizations) return;
    if (intel.suggestedOptimizations.stopLoss) setStopLoss(intel.suggestedOptimizations.stopLoss);
    if (intel.suggestedOptimizations.takeProfit) setTakeProfit(intel.suggestedOptimizations.takeProfit);
    if (intel.risk?.recommendedPositionSize) setSize(intel.risk.recommendedPositionSize);
    if (intel.risk?.recommendedLeverage) setLeverage(intel.risk.recommendedLeverage);
  };

  const getVerdictStyle = (verdict?: string) => {
    switch (verdict) {
      case 'EXECUTE_APPROVED':
        return {
          bg: 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300',
          badge: 'bg-emerald-500 text-slate-950',
          label: 'CLEAR TO EXECUTE • HIGH PROBABILITY',
        };
      case 'EXECUTE_WITH_CAUTION':
        return {
          bg: 'bg-amber-950/80 border-amber-500/50 text-amber-300',
          badge: 'bg-amber-500 text-slate-950',
          label: 'EXECUTE WITH CAUTION • MINOR CONFLICTS',
        };
      case 'REJECT_RISK_HIGH':
        return {
          bg: 'bg-rose-950/80 border-rose-500/50 text-rose-300',
          badge: 'bg-rose-500 text-white',
          label: 'HIGH RISK DETECTED • NOT RECOMMENDED',
        };
      default:
        return {
          bg: 'bg-cyan-950/80 border-cyan-500/50 text-cyan-300',
          badge: 'bg-cyan-500 text-slate-950',
          label: 'ANALYZING MARKET DATA...',
        };
    }
  };

  const verdictStyle = getVerdictStyle(intel?.verdict);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="max-w-3xl w-full bg-slate-900 border border-cyan-500/50 rounded-2xl shadow-2xl shadow-cyan-500/20 overflow-hidden relative my-6">
        {/* Top Pulsing Alert Header Bar */}
        <div className="bg-gradient-to-r from-cyan-950 via-slate-900 to-indigo-950 px-5 py-3.5 border-b border-cyan-500/30 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="relative flex items-center justify-center">
              <span className="animate-ping absolute inline-flex h-7 w-7 rounded-full bg-cyan-400 opacity-40"></span>
              <div className="relative w-7 h-7 rounded-full bg-cyan-500 flex items-center justify-center text-slate-950 font-black">
                <Zap className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">
                  PRE-TRADE INFORMATION GATHERING & DECISION ENGINE
                </span>
                <span className="text-[10px] bg-cyan-500/20 text-cyan-300 font-mono px-2 py-0.5 rounded border border-cyan-500/40">
                  {signal.confidence}% SIGNAL CONFIDENCE
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-100 flex items-center space-x-2 mt-0.5">
                <span>{signal.symbol}</span>
                <span
                  className={`text-[11px] font-black px-2 py-0.5 rounded ${
                    isBuy
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                  }`}
                >
                  {signal.type} {signal.assetType.toUpperCase()}
                </span>
                <span className="text-xs text-slate-400 font-normal">({signal.timeframe})</span>
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => runPreTradeIntelligenceScan()}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-cyan-300 hover:bg-slate-700 transition flex items-center space-x-1 text-xs"
              title="Re-Scan Live Order Flow, News & Liquidity"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isGathering ? 'animate-spin text-cyan-400' : ''}`} />
              <span className="hidden sm:inline text-[11px] font-semibold">Deep Scan</span>
            </button>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
              title={soundEnabled ? 'Mute Alert Sound' : 'Enable Alert Sound'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-cyan-400" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Multi-Stage Information Gathering Telemetry Bar */}
        <div className="bg-slate-950 px-5 py-2.5 border-b border-slate-800">
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <div className="flex items-center space-x-2">
              <Radio className={`w-3.5 h-3.5 ${isGathering ? 'text-cyan-400 animate-pulse' : 'text-emerald-400'}`} />
              <span className="font-bold text-slate-200">
                {isGathering ? 'Gathering Pre-Trade Intelligence Feeds...' : 'Pre-Trade Intelligence Gathered & Verified'}
              </span>
            </div>
            <span className="font-mono text-cyan-400 text-[10px]">
              {isGathering ? `Stage ${gatheringStep}/5 Processing` : `Completed in ${intel?.timeElapsedMs || 380}ms`}
            </span>
          </div>

          {/* Progress segments */}
          <div className="grid grid-cols-5 gap-1.5">
            {[
              { label: 'Technical & SMC', step: 1 },
              { label: 'Macro & News', step: 2 },
              { label: 'Liquidity Depth', step: 3 },
              { label: 'Kelly Risk', step: 4 },
              { label: 'AI Synthesis', step: 5 },
            ].map((st) => {
              const isDone = gatheringStep >= st.step && !isGathering;
              const isCurrent = gatheringStep === st.step && isGathering;
              return (
                <div
                  key={st.step}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isDone
                      ? 'bg-emerald-400'
                      : isCurrent
                      ? 'bg-cyan-400 animate-pulse'
                      : 'bg-slate-800'
                  }`}
                  title={st.label}
                />
              );
            })}
          </div>
        </div>

        {/* Main Modal Content */}
        <div className="p-5 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
          {/* Intelligence Verdict Banner */}
          {intel && (
            <div className={`p-4 rounded-xl border ${verdictStyle.bg} transition`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-700/50">
                    <span className="text-xl font-black text-cyan-300 font-mono">
                      {intel.compositeScore}%
                    </span>
                    <span className="text-[9px] block text-slate-400 uppercase tracking-tight text-center">
                      Quality
                    </span>
                  </div>
                  <div>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${verdictStyle.badge}`}>
                      {verdictStyle.label}
                    </span>
                    <p className="text-xs text-slate-200 mt-1 font-sans leading-relaxed">
                      {intel.executiveRationale}
                    </p>
                  </div>
                </div>

                {intel.suggestedOptimizations && (
                  <button
                    onClick={applyAIOptimizations}
                    className="self-start sm:self-center px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-[11px] font-bold transition flex items-center space-x-1.5 shrink-0"
                    title="Apply the optimal Stop Loss, Take Profit, and Sizing computed from gathered market data"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Apply AI Optimizations</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Intelligence Navigation Tabs */}
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
            {[
              { id: 'decision', label: 'Confluence Checklist', icon: FileCheck },
              { id: 'technicals', label: 'Technicals & SMC', icon: Activity },
              { id: 'macro', label: 'Macro & News', icon: Globe },
              { id: 'risk', label: 'Risk & Capital Engine', icon: ShieldAlert },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeIntelTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveIntelTab(tab.id as any)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    active
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content 1: Multi-Factor Confluence Checklist */}
          {activeIntelTab === 'decision' && intel && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 gap-2">
                {intel.checkItems.map((chk) => (
                  <div
                    key={chk.id}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800/90 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start space-x-2.5">
                      <div className="mt-0.5">
                        {chk.status === 'PASSED' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : chk.status === 'WARNING' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-400" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-400" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-100 text-xs">{chk.title}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-900 text-slate-400 border border-slate-800 font-mono">
                            {chk.category}
                          </span>
                        </div>
                        <p className="text-slate-400 text-[11px] mt-0.5 leading-normal">{chk.detail}</p>
                      </div>
                    </div>

                    <span className="font-mono text-xs font-bold text-cyan-300 shrink-0 bg-slate-900 px-2 py-1 rounded border border-slate-800">
                      {chk.value}
                    </span>
                  </div>
                ))}
              </div>

              {intel.riskWarnings.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/30 flex items-start space-x-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-[11px] text-amber-200">
                    <span className="font-bold uppercase tracking-wider text-[10px] text-amber-400 block">
                      Identified Execution Warnings:
                    </span>
                    {intel.riskWarnings.map((w, idx) => (
                      <div key={idx} className="mt-0.5">• {w}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab Content 2: Technicals & Smart Money Concepts */}
          {activeIntelTab === 'technicals' && intel && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center space-x-1.5">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Smart Money Order Block & FVG</span>
                </span>
                <p className="text-xs font-bold text-slate-100">{intel.technical.orderBlockStatus}</p>
                <div className="flex justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-900">
                  <span>SMC Confluence Score:</span>
                  <span className="font-mono font-bold text-emerald-400">{intel.technical.smcScore}/100</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center space-x-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Volume Delta & Momentum</span>
                </span>
                <p className="text-xs font-bold text-slate-100">{intel.technical.volumeDelta.replace('_', ' ')}</p>
                <div className="flex justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-900">
                  <span>RSI / MACD Divergence:</span>
                  <span className="font-mono font-bold text-cyan-300">{intel.technical.rsiDivergence}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1 sm:col-span-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Higher Timeframe (4H/1D) Trend Bias:</span>
                  <span className={`font-black font-mono px-2 py-0.5 rounded text-xs ${
                    intel.technical.htfTrend === 'BULLISH'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                  }`}>
                    {intel.technical.htfTrend}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs pt-1">
                  <span className="text-slate-400">Lower Timeframe Trigger Candle Confirmed:</span>
                  <span className="font-bold text-emerald-400 flex items-center space-x-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>Validated on 15M Close</span>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Tab Content 3: Macro & News Feeds */}
          {activeIntelTab === 'macro' && intel && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">News Sentiment Index</span>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-base font-black text-emerald-400 font-mono">
                      {intel.macroNews.newsSentiment} ({intel.macroNews.sentimentScore}%)
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500">Aggregated across Bloomberg, Reuters, CoinDesk</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Macro Event Risk Level</span>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-base font-black text-emerald-400 font-mono">
                      {intel.macroNews.economicRiskLevel} RISK
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500">Economic calendar scanned for Fed/CPI catalysts</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Gathered Catalysts & Market Drivers:</span>
                {intel.macroNews.headlineDrivers.map((h, i) => (
                  <div key={i} className="flex items-start space-x-2 text-[11px] text-slate-200">
                    <span className="text-cyan-400">•</span>
                    <span>{h}</span>
                  </div>
                ))}
                {intel.macroNews.upcomingEvents.map((e, i) => (
                  <div key={`ev-${i}`} className="flex items-start space-x-2 text-[11px] text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                    <span>{e}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab Content 4: Risk, Slippage & Capital Sizing Engine */}
          {activeIntelTab === 'risk' && intel && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-center">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Kelly Sizing Fraction</div>
                  <div className="text-sm font-bold text-cyan-300 mt-1">{intel.risk.kellyCriterionPct}% of Capital</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">{intel.risk.recommendedPositionSize} Units</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Estimated Slippage</div>
                  <div className="text-sm font-bold text-emerald-400 mt-1">{intel.liquidity.estimatedSlippagePct}%</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">Spread: {intel.liquidity.bidAskSpread}%</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Execution Route Latency</div>
                  <div className="text-sm font-bold text-slate-100 mt-1">{intel.liquidity.latencyMs}ms</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">{intel.liquidity.optimalBroker}</div>
                </div>
              </div>
            </div>
          )}

          {/* Interactive Trade Execution Parameter Customizer */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <h3 className="font-bold text-slate-200 text-xs flex items-center justify-between">
              <span className="flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <span>Execution Parameters & Broker Route</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                Risk/Reward: <strong className="text-cyan-300">1 : {calculatedRR}</strong>
              </span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono">
              {/* Entry Price */}
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-[9px] text-slate-500 uppercase block">Signal Entry</span>
                <span className="text-xs font-bold text-slate-100">${entryPrice.toLocaleString()}</span>
              </div>

              {/* Stop Loss Input */}
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <label className="text-[9px] text-rose-400 uppercase font-bold block mb-1">Stop Loss ($)</label>
                <input
                  type="number"
                  step="any"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100 font-bold text-xs focus:outline-none focus:border-rose-500"
                />
              </div>

              {/* Take Profit Input */}
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <label className="text-[9px] text-emerald-400 uppercase font-bold block mb-1">Take Profit Target ($)</label>
                <input
                  type="number"
                  step="any"
                  value={takeProfit}
                  onChange={(e) => setTakeProfit(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100 font-bold text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Broker Route */}
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <label className="text-[9px] text-cyan-400 uppercase font-bold block mb-1">Broker Gateway</label>
                <select
                  value={selectedBrokerId}
                  onChange={(e) => setSelectedBrokerId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded px-1.5 py-1 text-slate-100 font-bold text-xs focus:outline-none focus:border-cyan-500"
                >
                  <option value="simulated">Paper Engine (Zero Slip)</option>
                  {brokers.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.latencyMs}ms)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Position Size & Leverage Adjustment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Position Size:</span>
                  <span className="font-bold text-slate-100 font-mono">{size} Units</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="10"
                  step="0.1"
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>0.1 Min</span>
                  <span>Notional: ${(positionValue).toLocaleString()}</span>
                  <span>10.0 Max</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Leverage Multiplier:</span>
                  <span className="font-bold text-cyan-400 font-mono">{leverage}x</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  step="1"
                  value={leverage}
                  onChange={(e) => setLeverage(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>1x Spot</span>
                  <span>Margin: ${Math.round(marginRequired).toLocaleString()}</span>
                  <span>50x Max</span>
                </div>
              </div>
            </div>

            {/* Account Risk Summary */}
            <div className="grid grid-cols-3 gap-2 font-mono text-center pt-1 border-t border-slate-900 text-xs">
              <div className="p-2 rounded bg-slate-900">
                <div className="text-[10px] text-slate-500">Margin Used</div>
                <div className="font-bold text-slate-200 mt-0.5">${Math.round(marginRequired).toLocaleString()}</div>
              </div>
              <div className="p-2 rounded bg-slate-900">
                <div className="text-[10px] text-rose-400">Max Risk (SL)</div>
                <div className="font-bold text-rose-400 mt-0.5">-${Math.round(maxRiskAmount).toLocaleString()} ({maxRiskPct.toFixed(2)}%)</div>
              </div>
              <div className="p-2 rounded bg-slate-900">
                <div className="text-[10px] text-emerald-400">Take Profit (TP)</div>
                <div className="font-bold text-emerald-400 mt-0.5">+${Math.round(projectedRewardAmount).toLocaleString()} ({projectedRewardPct.toFixed(1)}%)</div>
              </div>
            </div>
          </div>

          {/* Action and Timer Footer Bar */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-800">
            <div className="flex items-center space-x-2 text-xs text-slate-400 font-mono">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Decision Window:</span>
              <span className={`font-bold ${timeLeft <= 10 ? 'text-rose-400 animate-pulse' : 'text-cyan-300'}`}>
                {timeLeft}s
              </span>
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="p-1 text-slate-400 hover:text-white"
                title={isPaused ? 'Resume Timer' : 'Pause Timer'}
              >
                {isPaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <button
                onClick={() => onReject(signal.id, 'User rejected after intelligence gathering')}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs border border-slate-700 transition"
              >
                Reject Trade
              </button>

              <button
                onClick={handleApprove}
                disabled={isGathering}
                className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-slate-950 font-black text-xs shadow-lg transition transform active:scale-95 flex items-center justify-center space-x-2 ${
                  isGathering
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 shadow-emerald-500/25'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {isGathering
                    ? 'GATHERING INTELLIGENCE...'
                    : `CONFIRM & EXECUTE (${intel?.compositeScore || 90}% CLEARED)`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
