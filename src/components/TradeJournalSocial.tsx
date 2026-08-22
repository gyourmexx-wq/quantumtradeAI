import React, { useState } from 'react';
import {
  BookOpen,
  Users,
  Award,
  Sparkles,
  Smile,
  Frown,
  CheckCircle2,
  Copy,
  Plus,
  Share2,
} from 'lucide-react';
import { TradeJournalEntry } from '../types/trading';

const INITIAL_JOURNAL: TradeJournalEntry[] = [
  {
    id: 'j-1',
    date: '2026-08-03',
    symbol: 'BTC/USD',
    type: 'LONG',
    entryPrice: 94200,
    exitPrice: 96450,
    pnl: 33750,
    pnlPercent: 23.88,
    emotion: 'DISCIPLINED',
    notes: 'Waited for 1H Bullish Order Block retest. Kept 10x leverage aligned with risk plan.',
    aiGrade: 'A+',
    aiFeedback: 'Flawless execution. Entry aligned with 0.618 Fibonacci golden pocket and ICT liquidity sweep. Zero behavioral FOMO detected.',
  },
  {
    id: 'j-2',
    date: '2026-08-01',
    symbol: 'NVDA',
    type: 'LONG',
    entryPrice: 132.5,
    exitPrice: 138.4,
    pnl: 1475,
    pnlPercent: 4.45,
    emotion: 'CALM',
    notes: 'Earnings momentum play. Scaled in 50% initial size.',
    aiGrade: 'A',
    aiFeedback: 'Solid trade discipline. Consider setting trailing stop loss after +3% gain to lock in profits.',
  },
];

const LEADERBOARD_TRADERS = [
  {
    id: 'trader-1',
    name: 'QuantCapital Alpha',
    roi30d: '+142.8%',
    winRate: '88.2%',
    drawdown: '2.8%',
    copiers: 3420,
    assets: 'Crypto & Tech Stocks',
  },
  {
    id: 'trader-2',
    name: 'SMC Institutional Flow',
    roi30d: '+98.4%',
    winRate: '84.5%',
    drawdown: '1.9%',
    copiers: 2180,
    assets: 'Forex Majors & Gold',
  },
  {
    id: 'trader-3',
    name: 'Delta Neutral Arbitrage',
    roi30d: '+64.2%',
    winRate: '92.1%',
    drawdown: '0.8%',
    copiers: 4120,
    assets: 'Crypto Yield & Futures',
  },
];

export const TradeJournalSocial: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'journal' | 'copy'>('journal');
  const [journalEntries, setJournalEntries] = useState<TradeJournalEntry[]>(INITIAL_JOURNAL);
  const [subscribedTraders, setSubscribedTraders] = useState<Record<string, boolean>>({});
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const handleCopyTrader = (name: string, id: string) => {
    const nextState = !subscribedTraders[id];
    setSubscribedTraders((prev) => ({ ...prev, [id]: nextState }));
    setFeedbackToast(
      nextState
        ? `✅ Successfully linked to ${name}'s institutional trade stream! Automated mirroring is active.`
        : `Unsubscribed from ${name}'s trade stream.`
    );
    setTimeout(() => setFeedbackToast(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <BookOpen className="w-6 h-6 text-cyan-400" />
            <h1 className="text-xl font-bold text-slate-100">AI Trade Journal & Copy Trading Network</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Automated trade recording, emotional state tracking, AI performance grading, and institutional copy trading
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-1.5 text-xs bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveSubTab('journal')}
            className={`px-4 py-1.5 rounded-lg font-bold transition ${
              activeSubTab === 'journal' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            AI Trade Journal
          </button>
          <button
            onClick={() => setActiveSubTab('copy')}
            className={`px-4 py-1.5 rounded-lg font-bold transition ${
              activeSubTab === 'copy' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Copy Trading Leaderboard
          </button>
        </div>
      </div>

      {feedbackToast && (
        <div className="p-3.5 rounded-xl bg-cyan-950/90 border border-cyan-500/50 text-cyan-200 text-xs font-bold flex items-center justify-between shadow-lg animate-fade-in">
          <span>{feedbackToast}</span>
          <button onClick={() => setFeedbackToast(null)} className="text-cyan-400 hover:text-white">✕</button>
        </div>
      )}

      {activeSubTab === 'journal' ? (
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-100">Automated Behavioral Journal Logs</h2>

          <div className="space-y-4">
            {journalEntries.map((j) => (
              <div key={j.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-3">
                    <span className="font-bold text-base text-slate-100">{j.symbol}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {j.type}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">{j.date}</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-slate-400">Emotion:</span>
                    <span className="text-xs font-extrabold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                      {j.emotion}
                    </span>
                    <span className="text-sm font-black text-amber-300 bg-amber-950/80 px-2.5 py-0.5 rounded border border-amber-700">
                      Grade: {j.aiGrade}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs">
                  <div>Entry: ${j.entryPrice.toLocaleString()}</div>
                  <div>Exit: ${j.exitPrice.toLocaleString()}</div>
                  <div className="text-emerald-400 font-bold">
                    P&L: +${j.pnl.toLocaleString()} (+{j.pnlPercent}%)
                  </div>
                </div>

                <p className="text-xs text-slate-300">
                  <strong className="text-slate-400">Trader Notes:</strong> {j.notes}
                </p>

                <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-800/50 text-xs text-slate-300 flex items-start space-x-2">
                  <Sparkles className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-cyan-300 block mb-0.5">AI Behavioral Coach Feedback:</strong>
                    {j.aiFeedback}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Copy Trading Leaderboard */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {LEADERBOARD_TRADERS.map((t) => {
            const isSubbed = !!subscribedTraders[t.id];
            return (
              <div key={t.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 hover:border-cyan-500/40 transition flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-100">{t.name}</span>
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded border border-emerald-800 font-mono">
                      {t.roi30d} 30D
                    </span>
                  </div>

                  <div className="text-xs text-slate-400">Focus: {t.assets}</div>

                  <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Win Rate</span>
                      <span className="text-cyan-400 font-bold">{t.winRate}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Max DD</span>
                      <span className="text-rose-400 font-bold">{t.drawdown}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Copiers</span>
                      <span className="text-slate-200 font-bold">{t.copiers + (isSubbed ? 1 : 0)}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleCopyTrader(t.name, t.id)}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs shadow-md transition ${
                    isSubbed
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white'
                  }`}
                >
                  {isSubbed ? '✓ Active Copying' : 'One-Click Copy Strategy'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
