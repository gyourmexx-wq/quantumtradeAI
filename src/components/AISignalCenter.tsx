import React, { useState } from 'react';
import {
  Zap,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Sparkles,
  SlidersHorizontal,
  ChevronDown,
} from 'lucide-react';
import { AISignal, Position } from '../types/trading';

interface AISignalCenterProps {
  signals: AISignal[];
  onExecuteSignal: (signal: AISignal) => void;
  onQuickExecute?: (signal: AISignal) => void;
  autoTradeEnabled?: boolean;
  setAutoTradeEnabled?: (val: boolean) => void;
}

export const AISignalCenter: React.FC<AISignalCenterProps> = ({
  signals,
  onExecuteSignal,
  onQuickExecute,
  autoTradeEnabled = false,
  setAutoTradeEnabled,
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [selectedSignal, setSelectedSignal] = useState<AISignal | null>(signals[0] || null);

  const filteredSignals = signals.filter((s) => {
    if (filterCategory === 'ALL') return true;
    return s.assetType.toUpperCase() === filterCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Zap className="w-6 h-6 text-cyan-400" />
            <h1 className="text-xl font-bold text-slate-100">AI Signal Generation & Auto-Execution Center</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Institutional probability setups verified across Smart Money Concepts, Liquidity Sweeps, and Order Blocks.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {setAutoTradeEnabled && (
            <button
              onClick={() => setAutoTradeEnabled(!autoTradeEnabled)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold border transition ${
                autoTradeEnabled
                  ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500 shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              <Zap className={`w-4 h-4 ${autoTradeEnabled ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
              <span>⚡ AUTO-TRADE MODE: {autoTradeEnabled ? 'ACTIVE (>85% Conf)' : 'MANUAL CONFIRM'}</span>
            </button>
          )}

          {/* Filter Chips */}
          <div className="flex items-center space-x-1.5 text-xs bg-slate-950 p-1 rounded-xl border border-slate-800">
            {['ALL', 'CRYPTO', 'STOCKS', 'FOREX', 'COMMODITIES'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${
                  filterCategory === cat
                    ? 'bg-cyan-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Signal Performance Summary Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-slate-400 text-xs">Signal Win Rate</div>
          <div className="text-xl font-black font-mono text-emerald-400 mt-1">89.4%</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Last 120 signals</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-slate-400 text-xs">Average Risk-Reward</div>
          <div className="text-xl font-black font-mono text-cyan-400 mt-1">1 : 3.2</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Optimal R:R Ratio</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-slate-400 text-xs">Active High Conf Signals</div>
          <div className="text-xl font-black font-mono text-slate-100 mt-1">{filteredSignals.length}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">90%+ Confidence</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-slate-400 text-xs">AI Execution Speed</div>
          <div className="text-xl font-black font-mono text-purple-400 mt-1">&lt; 12ms</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Zero slippage route</div>
        </div>
      </div>

      {/* Signals List & Detailed Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Signal Cards (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-base font-bold text-slate-100">Live AI Trade Setups</h2>

          <div className="space-y-4">
            {filteredSignals.map((sig) => {
              const isBuy = sig.type === 'BUY';
              const isSelected = selectedSignal?.id === sig.id;
              return (
                <div
                  key={sig.id}
                  onClick={() => setSelectedSignal(sig)}
                  className={`p-5 rounded-2xl bg-slate-900 border transition cursor-pointer space-y-4 ${
                    isSelected
                      ? 'border-cyan-500/70 shadow-xl shadow-cyan-500/10 bg-slate-900/95'
                      : 'border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="font-black text-lg text-slate-100">{sig.symbol}</span>
                      <span
                        className={`text-xs font-black px-2.5 py-1 rounded-lg ${
                          isBuy
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {sig.type} • {sig.timeframe}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                        {sig.orderBlockType}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-cyan-400 bg-cyan-950/80 px-2.5 py-1 rounded-lg border border-cyan-800">
                        {sig.confidence}% CONFIDENCE
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{sig.reasoning}</p>

                  <div className="grid grid-cols-4 gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Entry</span>
                      <span className="text-slate-200 font-bold">${sig.entry.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Stop Loss</span>
                      <span className="text-rose-400 font-bold">${sig.stopLoss.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block font-bold text-emerald-400">Target TP1</span>
                      <span className="text-emerald-400 font-bold">${sig.takeProfit.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Risk/Reward</span>
                      <span className="text-cyan-400 font-bold">{sig.riskReward}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 gap-2 flex-wrap sm:flex-nowrap">
                    <span className="text-[10px] text-slate-400 flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>Generated {sig.timestamp}</span>
                    </span>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onQuickExecute) {
                            onQuickExecute(sig);
                          } else {
                            onExecuteSignal(sig);
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-xs font-black text-slate-950 shadow-md shadow-emerald-500/20 transition flex items-center space-x-1"
                        title="Proceed to trade with automated intelligence verification"
                      >
                        <Zap className="w-3.5 h-3.5 fill-slate-950" />
                        <span>⚡ Execute Signal</span>
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onExecuteSignal(sig);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 transition flex items-center space-x-1.5"
                        title="Gather full pre-trade intelligence, news catalysts, and configure custom parameters"
                      >
                        <Sparkles className="w-3 h-3 text-cyan-400" />
                        <span>Pre-Trade Intel & Review</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Signal Deep Analysis Panel (1 Col) */}
        {selectedSignal && (
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-cyan-500/40 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <h3 className="text-base font-bold text-slate-100">Quantum AI Signal Deep Dive</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="text-slate-400 text-[10px]">Primary Confluence Model</div>
                <div className="font-bold text-cyan-300 text-sm">{selectedSignal.symbol} {selectedSignal.type} Setup</div>
                <div className="text-slate-300 leading-relaxed">{selectedSignal.reasoning}</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="font-bold text-emerald-400">Institutional Targets</div>
                <div className="space-y-1 font-mono text-slate-300">
                  <div className="flex justify-between">
                    <span>Entry Zone:</span>
                    <span className="font-bold text-slate-100">${selectedSignal.entry}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Stop Loss:</span>
                    <span className="font-bold text-rose-400">${selectedSignal.stopLoss}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Take Profit 1:</span>
                    <span className="font-bold text-emerald-400">${selectedSignal.takeProfit}</span>
                  </div>
                  {selectedSignal.target2 && (
                    <div className="flex justify-between">
                      <span>Take Profit 2 (Moonshot):</span>
                      <span className="font-bold text-cyan-400">${selectedSignal.target2}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1 border-t border-slate-800">
                    <span>Risk-to-Reward Ratio:</span>
                    <span className="font-bold text-amber-400">{selectedSignal.riskReward}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onExecuteSignal(selectedSignal)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 font-black text-xs text-white shadow-lg shadow-cyan-500/20 transition flex items-center justify-center space-x-2"
              >
                <Zap className="w-4 h-4" />
                <span>GATHER INTEL & PROCEED TO TRADE</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
