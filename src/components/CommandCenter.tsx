import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Zap,
  Bot,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  Activity,
  DollarSign,
  AlertTriangle,
  Play,
  Pause,
  XCircle,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Asset, Position, AISignal, TradingBot, UserProfile } from '../types/trading';

interface CommandCenterProps {
  userProfile: UserProfile;
  setUserProfile?: React.Dispatch<React.SetStateAction<UserProfile>>;
  assets: Asset[];
  positions: Position[];
  setPositions: React.Dispatch<React.SetStateAction<Position[]>>;
  signals: AISignal[];
  bots: TradingBot[];
  setBots: React.Dispatch<React.SetStateAction<TradingBot[]>>;
  onNavigate: (tab: string) => void;
  onExecuteSignal: (sig: AISignal) => void;
  onClosePosition?: (id: string) => void;
}

const EQUITY_HISTORY = [
  { date: '08:00', balance: 1210000 },
  { date: '10:00', balance: 1218000 },
  { date: '12:00', balance: 1224000 },
  { date: '14:00', balance: 1219000 },
  { date: '16:00', balance: 1235000 },
  { date: '18:00', balance: 1240000 },
  { date: '20:00', balance: 1245800 },
];

export const CommandCenter: React.FC<CommandCenterProps> = ({
  userProfile,
  setUserProfile,
  assets,
  positions,
  setPositions,
  signals,
  bots,
  setBots,
  onNavigate,
  onExecuteSignal,
  onClosePosition,
}) => {
  const totalPnL = positions.reduce((acc, pos) => acc + pos.pnl, 0);
  const totalMarginUsed = positions.reduce((acc, pos) => acc + pos.entryPrice * pos.size, 0);

  const handleClosePosition = (id: string) => {
    if (onClosePosition) {
      onClosePosition(id);
      return;
    }

    const posToClose = positions.find((p) => p.id === id);
    if (!posToClose) return;

    setPositions((prev) => prev.filter((p) => p.id !== id));
    if (setUserProfile) {
      setUserProfile((prev) => ({
        ...prev,
        totalCapital: Number((prev.totalCapital + posToClose.pnl).toFixed(2)),
        dailyProfit: Number((prev.dailyProfit + posToClose.pnl).toFixed(2)),
        totalProfit: Number((prev.totalProfit + posToClose.pnl).toFixed(2)),
      }));
    }
  };

  const toggleBotStatus = (id: string) => {
    setBots((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          const nextStatus = b.status === 'RUNNING' ? 'PAUSED' : 'RUNNING';
          return { ...b, status: nextStatus };
        }
        return b;
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Welcome & KPI Metrics Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {/* Metric 1: Total Equity */}
        <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md relative overflow-hidden group hover:border-cyan-500/40 transition">
          <div className="absolute top-0 right-0 p-2 sm:p-3 opacity-10 group-hover:opacity-20 transition text-cyan-400">
            <DollarSign className="w-12 h-12 sm:w-16 sm:h-16" />
          </div>
          <div className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider truncate">Portfolio Balance</div>
          <div className="text-lg sm:text-2xl font-black font-mono text-slate-100 mt-1">
            ${userProfile.totalCapital.toLocaleString()}
          </div>
          <div className="flex items-center space-x-1.5 sm:space-x-2 mt-1.5 sm:mt-2 text-[10px] sm:text-xs">
            <span className="flex items-center text-emerald-400 font-mono font-bold bg-emerald-950/60 px-1.5 sm:px-2 py-0.5 rounded border border-emerald-800/60 text-[10px] sm:text-xs">
              <TrendingUp className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5 sm:mr-1" />
              +2.78%
            </span>
            <span className="text-slate-500 hidden sm:inline">Today</span>
          </div>
        </div>

        {/* Metric 2: Open Un-realized P&L */}
        <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md relative overflow-hidden group hover:border-emerald-500/40 transition">
          <div className="absolute top-0 right-0 p-2 sm:p-3 opacity-10 group-hover:opacity-20 transition text-emerald-400">
            <Activity className="w-12 h-12 sm:w-16 sm:h-16" />
          </div>
          <div className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider truncate">Open P&L</div>
          <div className="text-lg sm:text-2xl font-black font-mono text-emerald-400 mt-1">
            +${totalPnL.toLocaleString()}
          </div>
          <div className="flex items-center space-x-1.5 sm:space-x-2 mt-1.5 sm:mt-2 text-[10px] sm:text-xs text-slate-400">
            <span className="font-mono text-slate-200">{positions.length} Active</span>
            <span>•</span>
            <span className="text-slate-400 truncate">Margin ${Math.round(totalMarginUsed).toLocaleString()}</span>
          </div>
        </div>

        {/* Metric 3: AI Bot Fleet Win Rate */}
        <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md relative overflow-hidden group hover:border-blue-500/40 transition">
          <div className="absolute top-0 right-0 p-2 sm:p-3 opacity-10 group-hover:opacity-20 transition text-blue-400">
            <Bot className="w-12 h-12 sm:w-16 sm:h-16" />
          </div>
          <div className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider truncate">Bot Win Rate</div>
          <div className="flex items-center space-x-1.5 sm:space-x-2 mt-1">
            <span className="text-lg sm:text-2xl font-black font-mono text-slate-100">82.6%</span>
            <span className="text-[9px] sm:text-xs text-cyan-400 font-bold bg-cyan-950/60 px-1.5 py-0.2 rounded border border-cyan-800/60">
              Win Rate
            </span>
          </div>
          <div className="flex items-center space-x-1.5 sm:space-x-2 mt-1.5 sm:mt-2 text-[10px] sm:text-xs text-slate-400">
            <span className="text-emerald-400 font-bold">
              {bots.filter((b) => b.status === 'RUNNING').length}/{bots.length} Active
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="text-slate-400 hidden sm:inline">70 Trades/24h</span>
          </div>
        </div>

        {/* Metric 4: Risk Exposure & Sharpe */}
        <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md relative overflow-hidden group hover:border-purple-500/40 transition">
          <div className="absolute top-0 right-0 p-2 sm:p-3 opacity-10 group-hover:opacity-20 transition text-purple-400">
            <ShieldCheck className="w-12 h-12 sm:w-16 sm:h-16" />
          </div>
          <div className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider truncate">Sharpe & Risk</div>
          <div className="flex items-center space-x-1.5 sm:space-x-2 mt-1">
            <span className="text-lg sm:text-2xl font-black font-mono text-purple-300">2.85</span>
            <span className="text-[10px] sm:text-xs text-slate-400">Sharpe</span>
          </div>
          <div className="flex items-center space-x-1.5 sm:space-x-2 mt-1.5 sm:mt-2 text-[10px] sm:text-xs text-slate-400">
            <span className="text-emerald-400 font-bold">DD: 3.4%</span>
            <span className="text-slate-500 hidden sm:inline">(Max 5%)</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Equity Chart + Market Heatmap Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Equity Growth Area Chart (2 Cols) */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>Real-Time Portfolio Equity Growth</span>
              </h2>
              <p className="text-xs text-slate-400">Intraday performance trajectory driven by Quantum AI bots</p>
            </div>

            <div className="flex items-center space-x-1.5 text-xs bg-slate-950 p-1 rounded-xl border border-slate-800">
              {['1D', '1W', '1M', 'YTD', 'ALL'].map((tf, idx) => (
                <button
                  key={tf}
                  className={`px-2.5 py-1 rounded-lg font-bold transition ${
                    idx === 0
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={EQUITY_HISTORY}>
                <defs>
                  <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  domain={['auto', 'auto']}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                  }}
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Portfolio Value']}
                />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="#06b6d4"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#equityGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Market Sentiment & Top Performers Panel */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <PieChart className="w-4 h-4 text-cyan-400" />
              <span>Multi-Asset Radar</span>
            </h2>
            <button
              onClick={() => onNavigate('intelligence')}
              className="text-xs text-cyan-400 hover:underline flex items-center"
            >
              Pro View <ArrowUpRight className="w-3 h-3 ml-0.5" />
            </button>
          </div>

          <div className="space-y-3">
            {assets.slice(0, 5).map((ast) => {
              const isPos = ast.change24h >= 0;
              return (
                <div
                  key={ast.symbol}
                  onClick={() => onNavigate('intelligence')}
                  className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/60 hover:border-slate-700/80 flex items-center justify-between cursor-pointer transition"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                        isPos ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                      }`}
                    >
                      {ast.symbol.substring(0, 3)}
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-200">{ast.symbol}</div>
                      <div className="text-[10px] text-slate-400 uppercase">{ast.category}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono text-xs font-bold text-slate-100">${ast.price.toLocaleString()}</div>
                    <div className={`text-[11px] font-mono font-semibold ${isPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {isPos ? '+' : ''}
                      {ast.change24h.toFixed(2)}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Positions Table & AI Signals Quick Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Open Positions Table & Mobile Cards (2 Cols) */}
        <div className="lg:col-span-2 p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-100 flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span>Active Positions ({positions.length})</span>
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400">Live positions managed by Quantum AI algorithms</p>
            </div>
            <button
              onClick={() => onNavigate('intelligence')}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold hover:bg-cyan-500/30 transition min-h-[36px]"
            >
              + New Order
            </button>
          </div>

          {/* Mobile Position Cards (< md) */}
          <div className="md:hidden space-y-2.5">
            {positions.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500">No open positions. Use the intelligence terminal to execute.</div>
            ) : (
              positions.map((pos) => {
                const isLong = pos.type === 'LONG';
                const isProfit = pos.pnl >= 0;
                return (
                  <div
                    key={pos.id}
                    className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/90 space-y-2.5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-slate-100">{pos.symbol}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-black ${
                            isLong
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {pos.type} {pos.leverage}x
                        </span>
                      </div>
                      <span className={`font-mono font-black text-xs ${isProfit ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isProfit ? '+' : ''}${pos.pnl.toLocaleString()} ({pos.pnlPercent >= 0 ? '+' : ''}{pos.pnlPercent.toFixed(2)}%)
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[11px] bg-slate-900/80 p-2 rounded-lg font-mono">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Entry</span>
                        <span className="text-slate-200 font-semibold">${pos.entryPrice.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Current</span>
                        <span className="text-slate-200 font-semibold">${pos.currentPrice.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Stop Loss</span>
                        <span className="text-rose-400 font-semibold">${pos.stopLoss.toLocaleString()}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleClosePosition(pos.id)}
                      className="w-full py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 active:bg-rose-500/35 text-rose-300 border border-rose-500/30 text-xs font-bold transition min-h-[42px] flex items-center justify-center space-x-1"
                    >
                      <span>Close Position</span>
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop & Tablet Table (>= md) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Asset</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Entry</th>
                  <th className="py-2.5 px-3">Current</th>
                  <th className="py-2.5 px-3">Unrealized P&L</th>
                  <th className="py-2.5 px-3">Stop Loss</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {positions.map((pos) => {
                  const isLong = pos.type === 'LONG';
                  const isProfit = pos.pnl >= 0;
                  return (
                    <tr key={pos.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3 px-3 font-bold text-slate-100 flex items-center space-x-2">
                        <span>{pos.symbol}</span>
                        <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.2 rounded font-mono">
                          {pos.leverage}x
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            isLong
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {pos.type}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono">${pos.entryPrice.toLocaleString()}</td>
                      <td className="py-3 px-3 font-mono">${pos.currentPrice.toLocaleString()}</td>
                      <td className="py-3 px-3 font-mono font-bold">
                        <span className={isProfit ? 'text-emerald-400' : 'text-rose-400'}>
                          {isProfit ? '+' : ''}${pos.pnl.toLocaleString()} ({pos.pnlPercent.toFixed(2)}%)
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-400">${pos.stopLoss.toLocaleString()}</td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => handleClosePosition(pos.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/40 text-[11px] font-semibold transition min-h-[36px]"
                        >
                          Close
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Signal Stream */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>High-Confidence Signals</span>
            </h2>
            <button
              onClick={() => onNavigate('signals')}
              className="text-xs text-cyan-400 hover:underline flex items-center"
            >
              All Signals ({signals.length}) <ArrowUpRight className="w-3 h-3 ml-0.5" />
            </button>
          </div>

          <div className="space-y-3">
            {signals.slice(0, 3).map((sig) => {
              const isBuy = sig.type === 'BUY';
              return (
                <div
                  key={sig.id}
                  className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 space-y-2 transition"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-xs text-slate-100">{sig.symbol}</span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${
                          isBuy
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {sig.type}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1.5 text-[11px] font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/60">
                      <span>{sig.confidence}% CONFIDENCE</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">{sig.reasoning}</p>

                  <div className="flex items-center justify-between text-[11px] font-mono pt-1 text-slate-400 border-t border-slate-900">
                    <span>Target: <strong className="text-emerald-400">${sig.takeProfit}</strong></span>
                    <span>RR: <strong className="text-slate-200">{sig.riskReward}</strong></span>
                    <button
                      onClick={() => onExecuteSignal(sig)}
                      className="px-2.5 py-1 rounded bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-400 transition"
                    >
                      Execute
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active AI Trading Bot Fleet Controls */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Bot className="w-5 h-5 text-cyan-400" />
              <span>Autonomous Bot Execution Fleet</span>
            </h2>
            <p className="text-xs text-slate-400">Continuous 24/7 market monitoring and multi-strategy trade execution</p>
          </div>
          <button
            onClick={() => onNavigate('bots')}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 transition"
          >
            Manage Bot Algorithms →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {bots.map((bot) => {
            const isRunning = bot.status === 'RUNNING';
            return (
              <div
                key={bot.id}
                className={`p-4 rounded-xl bg-slate-950 border transition ${
                  isRunning ? 'border-cyan-500/40 shadow-lg shadow-cyan-500/5' : 'border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-100 truncate max-w-[140px]">{bot.name}</span>
                  <button
                    onClick={() => toggleBotStatus(bot.id)}
                    className={`p-1.5 rounded-lg transition ${
                      isRunning ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                    }`}
                  >
                    {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">{bot.strategy}</div>

                <div className="grid grid-cols-2 gap-2 my-3 py-2 px-2.5 rounded-lg bg-slate-900 border border-slate-800/80 text-[11px] font-mono">
                  <div>
                    <div className="text-[9px] text-slate-500 uppercase">24h Profit</div>
                    <div className="text-emerald-400 font-bold">+${bot.totalProfit.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-slate-500 uppercase">Win Rate</div>
                    <div className="text-cyan-400 font-bold">{bot.winRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="flex items-center space-x-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`}></span>
                    <span className="font-bold text-slate-300">{bot.status}</span>
                  </span>
                  <span>{bot.mode.replace('_', ' ')}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
