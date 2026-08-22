import React, { useState } from 'react';
import {
  ShieldAlert,
  PieChart,
  Sliders,
  Sparkles,
  AlertOctagon,
  RefreshCw,
  CheckCircle2,
  DollarSign,
  TrendingDown,
} from 'lucide-react';
import { ResponsiveContainer, PieChart as RePieChart, Pie, Cell, Tooltip } from 'recharts';
import { Position, UserProfile } from '../types/trading';

interface PortfolioRiskManagerProps {
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  positions: Position[];
  setPositions: React.Dispatch<React.SetStateAction<Position[]>>;
  onOpenOnboarding?: () => void;
}

const ALLOCATION_DATA = [
  { name: 'Cryptocurrency (BTC/ETH)', value: 55, color: '#06b6d4' },
  { name: 'US Tech Stocks (NVDA/AAPL)', value: 25, color: '#3b82f6' },
  { name: 'Forex Majors (EUR/USD)', value: 12, color: '#10b981' },
  { name: 'Commodities (Gold)', value: 8, color: '#eab308' },
];

export const PortfolioRiskManager: React.FC<PortfolioRiskManagerProps> = ({
  userProfile,
  setUserProfile,
  positions,
  setPositions,
  onOpenOnboarding,
}) => {
  const [dailyMaxLoss, setDailyMaxLoss] = useState('3.0');
  const [weeklyDrawdownLimit, setWeeklyDrawdownLimit] = useState('6.0');
  const [autoRebalance, setAutoRebalance] = useState(true);

  const handlePanicCloseAll = () => {
    if (confirm('CRITICAL EMERGENCY: Do you want to liquidate ALL active open positions immediately?')) {
      setPositions([]);
      alert('ALL POSITIONS LIQUIDATED. Risk circuit breaker triggered.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-6 h-6 text-rose-400" />
            <h1 className="text-xl font-bold text-slate-100">Institutional Risk Management & Portfolio Allocation</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time exposure control, circuit breakers, max drawdown limits, and AI-driven portfolio rebalancing
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {onOpenOnboarding && (
            <button
              onClick={onOpenOnboarding}
              className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-300 border border-cyan-500/30 transition shadow-md"
            >
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>Risk Profile Setup</span>
            </button>
          )}

          {/* Emergency Panic Circuit Breaker */}
          <button
            onClick={handlePanicCloseAll}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 text-xs font-black text-white shadow-lg shadow-rose-600/30 transition transform active:scale-95"
          >
            <AlertOctagon className="w-4 h-4" />
            <span>PANIC CIRCUIT BREAKER: LIQUIDATE ALL</span>
          </button>
        </div>
      </div>

      {/* Allocation Donut Chart & Risk Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Asset Allocation Donut Chart (1 Col) */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <PieChart className="w-4 h-4 text-cyan-400" />
            <span>Asset Allocation Matrix</span>
          </h2>

          <div className="h-56 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={ALLOCATION_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {ALLOCATION_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                  }}
                  formatter={(value: any) => [`${value}%`, 'Allocation']}
                />
              </RePieChart>
            </ResponsiveContainer>

            {/* Center Equity Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] text-slate-400 uppercase">Capital</span>
              <span className="text-sm font-black font-mono text-slate-100">
                ${(userProfile.totalCapital / 1000).toFixed(0)}k
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            {ALLOCATION_DATA.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs text-slate-300">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                  <span>{item.name}</span>
                </div>
                <span className="font-mono font-bold text-slate-100">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Loss Limits & Circuit Breaker Settings (1 Col) */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-rose-400" />
            <span>Drawdown & Loss Limits</span>
          </h2>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Daily Maximum Drawdown Threshold (%)
              </label>
              <input
                type="text"
                value={dailyMaxLoss}
                onChange={(e) => setDailyMaxLoss(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-mono text-slate-100 focus:border-rose-500 focus:outline-none"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                Trading bots automatically halt execution if daily losses exceed {dailyMaxLoss}%.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Weekly Circuit Breaker Limit (%)
              </label>
              <input
                type="text"
                value={weeklyDrawdownLimit}
                onChange={(e) => setWeeklyDrawdownLimit(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-mono text-slate-100 focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-xs text-slate-300 font-semibold">AI Auto-Rebalancing</span>
              <button
                onClick={() => setAutoRebalance(!autoRebalance)}
                className={`text-xs font-bold px-3 py-1 rounded-lg transition ${
                  autoRebalance
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {autoRebalance ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>
          </div>
        </div>

        {/* AI Rebalancing Recommendations (1 Col) */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-cyan-500/30 space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-slate-100">AI Portfolio Optimization</h3>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
            <div className="font-bold text-cyan-300 text-xs">Rebalancing Intelligence Advice</div>
            <p className="text-slate-300 leading-relaxed">
              Crypto allocation is currently <span className="text-amber-400 font-bold">55% (Overweighted)</span>.
              To optimize Sharpe ratio from 2.85 to <span className="text-emerald-400 font-bold">3.20</span>:
            </p>
            <ul className="space-y-2 text-slate-300 list-disc list-inside">
              <li>Trim <span className="text-cyan-300 font-semibold">BTC/USD</span> long margin by 10%</li>
              <li>Reallocate $62,000 into <span className="text-emerald-300 font-semibold">Gold Spot / USD</span> as inflation hedge</li>
              <li>Set stop-loss trailing distance to 1.8x ATR on <span className="text-cyan-300 font-semibold">NVDA</span></li>
            </ul>

            <button
              onClick={() => alert('AI Rebalancing executed seamlessly!')}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 font-bold text-xs text-white shadow-md transition"
            >
              Apply AI Rebalancing Recommendations
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
