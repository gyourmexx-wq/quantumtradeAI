import React, { useState } from 'react';
import {
  RotateCcw,
  TrendingUp,
  BarChart2,
  PieChart,
  Sliders,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Play,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts';
import { MOCK_BACKTEST } from '../services/mockMarketData';

export const BacktestingEngine: React.FC = () => {
  const [selectedAsset, setSelectedAsset] = useState('BTC/USD');
  const [timeframe, setTimeframe] = useState('1H');
  const [initialBalance, setInitialBalance] = useState(100000);
  const [backtestResult, setBacktestResult] = useState(MOCK_BACKTEST);
  const [isRunningSim, setIsRunningSim] = useState(false);

  const handleRunSimulation = () => {
    setIsRunningSim(true);
    setTimeout(() => {
      setIsRunningSim(false);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <RotateCcw className="w-6 h-6 text-cyan-400" />
            <h1 className="text-xl font-bold text-slate-100">Backtesting & Monte Carlo Simulation Engine</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Historical tick-level backtesting, drawdown probability stress-testing, and AI optimization suggestions
          </p>
        </div>

        <button
          onClick={handleRunSimulation}
          disabled={isRunningSim}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-bold text-white shadow-md shadow-cyan-500/20 transition disabled:opacity-50"
        >
          <Play className={`w-4 h-4 ${isRunningSim ? 'animate-spin' : ''}`} />
          <span>{isRunningSim ? 'Simulating Historical Ticks...' : 'Run Full Backtest'}</span>
        </button>
      </div>

      {/* Simulation Controls Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
        <div>
          <label className="block text-slate-400 mb-1 font-semibold">Asset Pair</label>
          <select
            value={selectedAsset}
            onChange={(e) => setSelectedAsset(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option>BTC/USD</option>
            <option>ETH/USD</option>
            <option>NVDA</option>
            <option>EUR/USD</option>
            <option>GOLD</option>
          </select>
        </div>

        <div>
          <label className="block text-slate-400 mb-1 font-semibold">Timeframe</label>
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option>15M</option>
            <option>1H</option>
            <option>4H</option>
            <option>1D</option>
          </select>
        </div>

        <div>
          <label className="block text-slate-400 mb-1 font-semibold">Starting Capital ($)</label>
          <input
            type="number"
            value={initialBalance}
            onChange={(e) => setInitialBalance(Number(e.target.value))}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 font-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-400 mb-1 font-semibold">Historical Range</label>
          <div className="py-2 px-3 bg-slate-950 border border-slate-800 rounded-xl font-mono text-slate-300">
            31 Months (Jan 2024 - Aug 2026)
          </div>
        </div>
      </div>

      {/* Backtest Performance Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase">Net Profit</div>
          <div className="text-lg font-black font-mono text-emerald-400 mt-1">
            +${backtestResult.netProfit.toLocaleString()}
          </div>
          <div className="text-[10px] text-emerald-400 font-bold">+{backtestResult.netProfitPercent}%</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase">Win Rate</div>
          <div className="text-lg font-black font-mono text-cyan-400 mt-1">{backtestResult.winRate}%</div>
          <div className="text-[10px] text-slate-500">{backtestResult.winningTrades} / {backtestResult.totalTrades} Win</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-bold text-rose-400">Max Drawdown</div>
          <div className="text-lg font-black font-mono text-rose-400 mt-1">-{backtestResult.maxDrawdown}%</div>
          <div className="text-[10px] text-slate-500">Peak-to-Trough</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase">Profit Factor</div>
          <div className="text-lg font-black font-mono text-purple-300 mt-1">{backtestResult.profitFactor}</div>
          <div className="text-[10px] text-slate-500">Gross W / Gross L</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase">Sharpe Ratio</div>
          <div className="text-lg font-black font-mono text-amber-300 mt-1">{backtestResult.sharpeRatio}</div>
          <div className="text-[10px] text-slate-500">Risk-Adjusted</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase">Total Trades</div>
          <div className="text-lg font-black font-mono text-slate-100 mt-1">{backtestResult.totalTrades}</div>
          <div className="text-[10px] text-slate-500">Simulated</div>
        </div>
      </div>

      {/* Equity Curve Chart & Monthly Returns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Historical Equity Curve (2 Cols) */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <span>Simulated Growth Equity Curve</span>
          </h2>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={backtestResult.equityCurve}>
                <defs>
                  <linearGradient id="backtestGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                  }}
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Simulated Balance']}
                />
                <Area type="monotone" dataKey="balance" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#backtestGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Improvement Suggestions (1 Col) */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-cyan-500/30 space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-slate-100">AI Optimization Insights</h3>
          </div>

          <div className="space-y-3">
            {backtestResult.aiSuggestions.map((sugg, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                <span>{sugg}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
