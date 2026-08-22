import React from 'react';
import {
  ShieldCheck,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Clock,
  DollarSign,
  TrendingUp,
  X,
  Lock,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  Activity,
  Sliders,
} from 'lucide-react';
import { OfflineSessionReport, UserProfile } from '../types/trading';

interface OfflineReportModalProps {
  report: OfflineSessionReport | null;
  isOpen: boolean;
  onClose: () => void;
  onApplyProfitToCapital?: (pnl: number) => void;
}

export const OfflineReportModal: React.FC<OfflineReportModalProps> = ({
  report,
  isOpen,
  onClose,
  onApplyProfitToCapital,
}) => {
  if (!isOpen || !report) return null;

  const isNetProfit = report.netProfit >= 0;
  const winRate =
    report.totalTrades > 0
      ? Math.round((report.winningTrades / report.totalTrades) * 100)
      : 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="max-w-2xl w-full bg-slate-900 border border-cyan-500/50 rounded-2xl shadow-2xl shadow-cyan-500/20 overflow-hidden relative my-6">
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-cyan-950 via-slate-900 to-indigo-950 px-5 py-4 border-b border-cyan-500/30 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">
                  24/7 CLOUD AUTONOMOUS ENGINE
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-500/30">
                  MINIMUM-RISK SAFEGUARDS ACTIVE
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-100 mt-0.5">
                Offline Session Execution Digest
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 text-xs max-h-[78vh] overflow-y-auto">
          {/* Executive Overview Highlight */}
          <div
            className={`p-4 rounded-xl border ${
              isNetProfit
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                  Offline Trading Period: {report.sessionStartTime} - {report.sessionEndTime} (
                  {report.offlineDurationMinutes} mins unattended)
                </span>
                <div className="flex items-baseline space-x-2 mt-1">
                  <span className="text-2xl font-black font-mono">
                    {isNetProfit ? '+' : ''}${report.netProfit.toLocaleString()}
                  </span>
                  <span className="text-xs font-bold text-slate-300">
                    Net Realized Profit while Offline
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-center font-mono">
                <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                  <div className="text-[9px] text-slate-400">WIN RATE</div>
                  <div className="text-sm font-black text-cyan-300">{winRate}%</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                  <div className="text-[9px] text-slate-400">MAX DRAWDOWN</div>
                  <div className="text-sm font-black text-emerald-400">
                    {report.maxDrawdownReachedPct}%
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 mt-2.5 font-sans leading-relaxed border-t border-slate-800/80 pt-2">
              🛡️ {report.safetySummary}
            </p>
          </div>

          {/* 4 Key Risk Mitigation Pillars */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-center">
            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[9px] text-slate-400 uppercase block">Per-Trade Loss Cap</span>
              <span className="text-xs font-bold text-emerald-400 mt-0.5 block">&le; 0.75% Max</span>
              <span className="text-[8px] text-slate-500">Strict Capital Preservation</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[9px] text-slate-400 uppercase block">Auto-Breakeven</span>
              <span className="text-xs font-bold text-cyan-300 mt-0.5 block">+1.0R Trail</span>
              <span className="text-[8px] text-slate-500">Zero Risk Lock on Gains</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[9px] text-slate-400 uppercase block">Daily Circuit Breaker</span>
              <span className="text-xs font-bold text-slate-200 mt-0.5 block">1.5% Hard Stop</span>
              <span className="text-[8px] text-slate-500">Zero Breaches Detected</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[9px] text-slate-400 uppercase block">News Shield</span>
              <span className="text-xs font-bold text-emerald-400 mt-0.5 block">ACTIVE (30m)</span>
              <span className="text-[8px] text-slate-500">Volatile Events Bypassed</span>
            </div>
          </div>

          {/* Executed Offline Trades Ledger */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-slate-300">
              <span className="font-bold flex items-center space-x-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span>Executed Offline Trades Ledger ({report.trades.length})</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                {report.winningTrades} Wins • {report.breakEvenTrades} BE • {report.losingTrades} Losses
              </span>
            </div>

            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {report.trades.map((tr) => {
                const isWin = tr.pnl > 0;
                const isBE = tr.pnl === 0 || tr.reason === 'BREAK_EVEN_TRAIL';
                return (
                  <div
                    key={tr.id}
                    className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/90 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center space-x-2.5">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-[10px] ${
                          tr.type === 'BUY'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {tr.type}
                      </div>

                      <div>
                        <div className="flex items-center space-x-2 font-mono">
                          <span className="font-bold text-slate-100">{tr.symbol}</span>
                          <span className="text-[10px] text-slate-500">({tr.botName})</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          ${tr.entryPrice.toLocaleString()} &rarr; ${tr.exitPrice.toLocaleString()}{' '}
                          <span className="text-slate-500">({tr.executedAt} - {tr.closedAt})</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <div
                        className={`font-black ${
                          isWin
                            ? 'text-emerald-400'
                            : isBE
                            ? 'text-cyan-300'
                            : 'text-rose-400'
                        }`}
                      >
                        {tr.pnl >= 0 ? '+' : ''}${tr.pnl.toLocaleString()}
                      </div>
                      <span
                        className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                          tr.reason === 'TAKE_PROFIT'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : tr.reason === 'BREAK_EVEN_TRAIL'
                            ? 'bg-cyan-500/20 text-cyan-300'
                            : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {tr.reason.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              Cloud autonomous engine continues monitoring positions in background.
            </span>

            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs shadow-lg shadow-cyan-500/25 transition flex items-center space-x-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Acknowledge & Sync Portfolio</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
