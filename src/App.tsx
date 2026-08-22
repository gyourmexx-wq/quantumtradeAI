import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OnboardingModal } from './components/OnboardingModal';
import { TradeConfirmationModal } from './components/TradeConfirmationModal';
import { OfflineReportModal } from './components/OfflineReportModal';
import { CommandCenter } from './components/CommandCenter';
import { MarketIntelligence } from './components/MarketIntelligence';
import { AIBotEngine } from './components/AIBotEngine';
import { AISignalCenter } from './components/AISignalCenter';
import { StrategyBuilder } from './components/StrategyBuilder';
import { BacktestingEngine } from './components/BacktestingEngine';
import { PortfolioRiskManager } from './components/PortfolioRiskManager';
import { EconomicNewsCenter } from './components/EconomicNewsCenter';
import { QuantumCopilot } from './components/QuantumCopilot';
import { TradeJournalSocial } from './components/TradeJournalSocial';
import { AdminSettings } from './components/AdminSettings';
import { CheckCircle2, AlertTriangle, Zap, X, ShieldCheck } from 'lucide-react';
import { simulateOfflineTradingCatchup } from './services/apiClient';

import {
  MOCK_ASSETS,
  MOCK_POSITIONS,
  MOCK_BOTS,
  MOCK_SIGNALS,
  MOCK_STRATEGIES,
  MOCK_BROKERS,
} from './services/mockMarketData';
import { UserProfile, Position, AISignal, Asset, OfflineSessionReport } from './types/trading';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('command');

  // User Profile State
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Chief Quant Trader',
    totalCapital: 1250000,
    availableMargin: 840000,
    dailyProfit: 42800,
    totalProfit: 284500,
    winRate: 88.4,
    riskProfile: 'BALANCED',
    tier: 'INSTITUTIONAL',
    mfaEnabled: true,
    onboarded: true,
  });

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [simulatedMode, setSimulatedMode] = useState<boolean>(true);

  // Trading Domain States
  const [assets, setAssets] = useState<Asset[]>(MOCK_ASSETS);
  const [positions, setPositions] = useState<Position[]>(MOCK_POSITIONS);
  const [bots, setBots] = useState(MOCK_BOTS);
  const [signals, setSignals] = useState<AISignal[]>(MOCK_SIGNALS);
  const [strategies, setStrategies] = useState(MOCK_STRATEGIES);
  const [brokers, setBrokers] = useState(MOCK_BROKERS);

  // Trade Confirmation Alert Modal & Toast Receipt States
  const [activeTradeAlert, setActiveTradeAlert] = useState<AISignal | null>(null);
  const [alertReceipt, setAlertReceipt] = useState<{ message: string; type: 'SUCCESS' | 'REJECTED' } | null>(null);
  const [autoTradeEnabled, setAutoTradeEnabled] = useState<boolean>(false);

  // Offline Session Digest State
  const [activeOfflineReport, setActiveOfflineReport] = useState<OfflineSessionReport | null>(null);
  const [showOfflineModal, setShowOfflineModal] = useState<boolean>(false);

  // 24/7 Cloud Background Offline Session Catchup Detector
  useEffect(() => {
    const LAST_SEEN_KEY = 'quantum_last_seen_ts';
    const now = Date.now();
    const lastSeen = localStorage.getItem(LAST_SEEN_KEY);

    if (lastSeen) {
      const elapsedMs = now - parseInt(lastSeen, 10);
      const elapsedMinutes = Math.floor(elapsedMs / (60 * 1000));

      // If user was away for more than 15 minutes, calculate simulated offline trades
      if (elapsedMinutes >= 15) {
        simulateOfflineTradingCatchup({
          bots,
          offlineMinutes: Math.min(1440, elapsedMinutes),
          userCapital: userProfile.totalCapital,
          riskSettings: {
            maxRiskPerTradePct: 0.75,
            dailyDrawdownLimitPct: 1.5,
            autoBreakevenAtR: 1.0,
            minConfidenceThreshold: 88,
            macroNewsBlackout: true,
            maxConcurrentPositions: 2,
            trailingStopActive: true,
            kellyFraction: 0.25,
            autoHedgeMarketVolatility: true,
          },
        }).then((report) => {
          if (report) {
            setActiveOfflineReport(report);
            setShowOfflineModal(true);
            if (report.netProfit !== 0) {
              setUserProfile((prev) => ({
                ...prev,
                totalCapital: Number((prev.totalCapital + report.netProfit).toFixed(2)),
                dailyProfit: Number((prev.dailyProfit + report.netProfit).toFixed(2)),
                totalProfit: Number((prev.totalProfit + report.netProfit).toFixed(2)),
              }));
            }
          }
        });
      }
    }

    // Update timestamp every 30 seconds
    localStorage.setItem(LAST_SEEN_KEY, now.toString());
    const heartbeat = setInterval(() => {
      localStorage.setItem(LAST_SEEN_KEY, Date.now().toString());
    }, 30000);

    return () => clearInterval(heartbeat);
  }, []);

  // Live price fluctuation simulation to create an active Bloomberg/Binance terminal feel
  useEffect(() => {
    const interval = setInterval(() => {
      setAssets((prevAssets) =>
        prevAssets.map((ast) => {
          const deltaPct = (Math.random() - 0.48) * 0.003;
          const newPrice = Math.max(0.01, ast.price * (1 + deltaPct));
          return {
            ...ast,
            price: Number(newPrice.toFixed(2)),
            change24h: ast.change24h + deltaPct * 10,
          };
        })
      );
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  // Update position prices and automated SL/TP checks atomically on asset price change
  useEffect(() => {
    setPositions((prevPositions) => {
      if (prevPositions.length === 0) return prevPositions;

      const remainingPositions: Position[] = [];
      const closedTrades: { symbol: string; pnl: number; type: 'TP' | 'SL'; price: number }[] = [];

      for (const pos of prevPositions) {
        const matchingAsset = assets.find((a) => a.symbol === pos.symbol);
        const currPrice = matchingAsset ? matchingAsset.price : pos.currentPrice;
        const priceDiff = currPrice - pos.entryPrice;
        const multiplier = pos.type === 'LONG' ? 1 : -1;
        const rawPnl = priceDiff * pos.size * multiplier;
        const pnlPercent = pos.entryPrice > 0 ? (rawPnl / (pos.entryPrice * pos.size)) * 100 * pos.leverage : 0;

        const updatedPos: Position = {
          ...pos,
          currentPrice: currPrice,
          pnl: Number(rawPnl.toFixed(2)),
          pnlPercent: Number(pnlPercent.toFixed(2)),
        };

        const isLong = pos.type === 'LONG';
        const hitTP = pos.takeProfit > 0 && (isLong ? currPrice >= pos.takeProfit : currPrice <= pos.takeProfit);
        const hitSL = pos.stopLoss > 0 && (isLong ? currPrice <= pos.stopLoss : currPrice >= pos.stopLoss);

        if (hitTP) {
          closedTrades.push({ symbol: pos.symbol, pnl: updatedPos.pnl, type: 'TP', price: currPrice });
        } else if (hitSL) {
          closedTrades.push({ symbol: pos.symbol, pnl: updatedPos.pnl, type: 'SL', price: currPrice });
        } else {
          remainingPositions.push(updatedPos);
        }
      }

      if (closedTrades.length > 0) {
        const totalClosedPnl = closedTrades.reduce((acc, c) => acc + c.pnl, 0);
        setTimeout(() => {
          setUserProfile((prev) => ({
            ...prev,
            totalCapital: Number((prev.totalCapital + totalClosedPnl).toFixed(2)),
            dailyProfit: Number((prev.dailyProfit + totalClosedPnl).toFixed(2)),
            totalProfit: Number((prev.totalProfit + totalClosedPnl).toFixed(2)),
          }));

          const lastTrade = closedTrades[0];
          if (lastTrade.type === 'TP') {
            setAlertReceipt({
              message: `🎯 TAKE PROFIT TRIGGERED! Auto-closed ${lastTrade.symbol} @ $${lastTrade.price}. Gain: +$${lastTrade.pnl.toLocaleString()} added to capital.`,
              type: 'SUCCESS',
            });
          } else {
            setAlertReceipt({
              message: `🛡️ STOP LOSS TRIGGERED! Auto-closed ${lastTrade.symbol} @ $${lastTrade.price} to preserve capital. Loss: -$${Math.abs(lastTrade.pnl).toLocaleString()}`,
              type: 'REJECTED',
            });
          }
          setTimeout(() => setAlertReceipt(null), 4500);
        }, 0);

        return remainingPositions;
      }

      return remainingPositions;
    });
  }, [assets]);

  // Manual Close Position Handler
  const handleClosePosition = (id: string) => {
    const posToClose = positions.find((p) => p.id === id);
    if (!posToClose) return;

    setPositions((prev) => prev.filter((p) => p.id !== id));
    setUserProfile((prev) => ({
      ...prev,
      totalCapital: Number((prev.totalCapital + posToClose.pnl).toFixed(2)),
      dailyProfit: Number((prev.dailyProfit + posToClose.pnl).toFixed(2)),
      totalProfit: Number((prev.totalProfit + posToClose.pnl).toFixed(2)),
    }));

    setAlertReceipt({
      message: `Position Closed on ${posToClose.symbol}! Realized P&L: ${posToClose.pnl >= 0 ? '+' : ''}$${posToClose.pnl.toLocaleString()}`,
      type: posToClose.pnl >= 0 ? 'SUCCESS' : 'REJECTED',
    });
    setTimeout(() => setAlertReceipt(null), 3500);
  };

  // Confirm Trade Callback from Modal or Auto-Execute
  const handleConfirmTradeAlert = ({
    signal,
    size,
    leverage,
    brokerId,
    stopLoss,
    takeProfit,
  }: {
    signal: AISignal;
    size: number;
    leverage: number;
    brokerId?: string;
    stopLoss: number;
    takeProfit: number;
  }) => {
    const newPos: Position = {
      id: `pos-${Date.now()}`,
      symbol: signal.symbol,
      assetType: signal.assetType,
      type: signal.type === 'BUY' ? 'LONG' : 'SHORT',
      entryPrice: signal.entry,
      currentPrice: signal.entry,
      size,
      leverage,
      pnl: 0,
      pnlPercent: 0,
      stopLoss,
      takeProfit,
      openTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setPositions((prev) => [newPos, ...prev]);
    setActiveTradeAlert(null);

    // Update signal status in signals array
    setSignals((prev) =>
      prev.map((s) => (s.id === signal.id ? { ...s, status: 'EXECUTED' } : s))
    );

    const brokerName = brokers.find((b) => b.id === brokerId)?.name || 'Simulated Engine';
    setAlertReceipt({
      message: `Trade Confirmed & Executed via ${brokerName}! Opened ${newPos.type} ${newPos.size} ${newPos.symbol} @ $${newPos.entryPrice}`,
      type: 'SUCCESS',
    });

    setTimeout(() => setAlertReceipt(null), 4500);
  };

  // Quick 1-Click Execution Helper
  const handleQuickExecuteSignal = (sig: AISignal) => {
    handleConfirmTradeAlert({
      signal: sig,
      size: 1.0,
      leverage: 10,
      brokerId: brokers.find((b) => b.status === 'CONNECTED')?.id || 'simulated',
      stopLoss: sig.stopLoss,
      takeProfit: sig.takeProfit,
    });
  };

  // Handle Trade Signal Trigger
  const handleExecuteSignal = (sig: AISignal) => {
    if (autoTradeEnabled) {
      handleQuickExecuteSignal(sig);
    } else {
      setActiveTradeAlert(sig);
    }
  };

  // Reject Trade Callback from Modal
  const handleRejectTradeAlert = (signalId: string, reason?: string) => {
    setActiveTradeAlert(null);
    setAlertReceipt({
      message: `Trade Signal Dismissed: ${reason || 'Manual user bypass'}`,
      type: 'REJECTED',
    });

    setTimeout(() => setAlertReceipt(null), 3500);
  };

  // Helper to trigger a fresh test signal alert on demand
  const handleTriggerRandomTestSignal = () => {
    const btcAsset = assets.find((a) => a.symbol === 'BTC/USD') || assets[0];
    const currentP = btcAsset ? btcAsset.price : 96450;

    const testSignal: AISignal = {
      id: `sig-alert-${Date.now()}`,
      symbol: btcAsset?.symbol || 'BTC/USD',
      assetType: 'crypto',
      type: 'BUY',
      confidence: 96,
      timeframe: '15M',
      entry: Number(currentP.toFixed(2)),
      stopLoss: Number((currentP * 0.982).toFixed(2)),
      takeProfit: Number((currentP * 1.045).toFixed(2)),
      target2: Number((currentP * 1.08).toFixed(2)),
      riskReward: '1 : 3.6',
      status: 'ACTIVE',
      reasoning: 'Smart Money Concepts (SMC) 15m Liquidity Sweep detected below key low with high volume delta imbalance. Institutional Order Block retest confirmed.',
      orderBlockType: '15M Bullish OB + FVG',
      timestamp: 'Just Now',
    };

    setActiveTradeAlert(testSignal);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 flex flex-col relative">
      {/* Top Header & Ticker Bar */}
      <Header
        userProfile={userProfile}
        setUserProfile={setUserProfile}
        assets={assets}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenOnboarding={() => setShowOnboarding(true)}
        simulatedMode={simulatedMode}
        setSimulatedMode={setSimulatedMode}
        onTriggerTestSignal={handleTriggerRandomTestSignal}
        autoTradeEnabled={autoTradeEnabled}
        setAutoTradeEnabled={setAutoTradeEnabled}
      />

      {/* Floating Trade Confirmation Receipt Toast Notification */}
      {alertReceipt && (
        <div
          className={`fixed top-16 right-4 z-50 p-4 rounded-xl border shadow-2xl flex items-center space-x-3 text-xs font-bold max-w-md transition transform animate-bounce-short ${
            alertReceipt.type === 'SUCCESS'
              ? 'bg-emerald-950/95 text-emerald-200 border-emerald-500/50 shadow-emerald-500/20'
              : 'bg-rose-950/95 text-rose-200 border-rose-500/50 shadow-rose-500/20'
          }`}
        >
          {alertReceipt.type === 'SUCCESS' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span className="flex-1">{alertReceipt.message}</span>
          <button onClick={() => setAlertReceipt(null)} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 md:p-6 pb-24 md:pb-8 space-y-4 sm:space-y-6">
        {activeTab === 'command' && (
          <CommandCenter
            userProfile={userProfile}
            setUserProfile={setUserProfile}
            assets={assets}
            positions={positions}
            setPositions={setPositions}
            bots={bots}
            setBots={setBots}
            signals={signals}
            onNavigate={(tab) => setActiveTab(tab)}
            onExecuteSignal={handleExecuteSignal}
            onClosePosition={handleClosePosition}
          />
        )}

        {(activeTab === 'intelligence' || activeTab === 'charts') && (
          <MarketIntelligence
            assets={assets}
            positions={positions}
            setPositions={setPositions}
          />
        )}

        {activeTab === 'bots' && (
          <AIBotEngine
            bots={bots}
            setBots={setBots}
            brokers={brokers}
            userProfile={userProfile}
            setUserProfile={setUserProfile}
            onShowOfflineReport={(report) => {
              setActiveOfflineReport(report);
              setShowOfflineModal(true);
            }}
          />
        )}

        {activeTab === 'signals' && (
          <AISignalCenter
            signals={signals}
            onExecuteSignal={handleExecuteSignal}
            onQuickExecute={handleQuickExecuteSignal}
            autoTradeEnabled={autoTradeEnabled}
            setAutoTradeEnabled={setAutoTradeEnabled}
          />
        )}

        {(activeTab === 'strategy' || activeTab === 'builder') && (
          <StrategyBuilder
            strategies={strategies}
            setStrategies={setStrategies}
          />
        )}

        {activeTab === 'backtest' && <BacktestingEngine />}

        {(activeTab === 'portfolio' || activeTab === 'risk') && (
          <PortfolioRiskManager
            userProfile={userProfile}
            setUserProfile={setUserProfile}
            positions={positions}
            setPositions={setPositions}
            onOpenOnboarding={() => setShowOnboarding(true)}
          />
        )}

        {activeTab === 'news' && <EconomicNewsCenter />}

        {activeTab === 'copilot' && (
          <QuantumCopilot
            userProfile={userProfile}
            positions={positions}
            assets={assets}
          />
        )}

        {activeTab === 'journal' && <TradeJournalSocial />}

        {(activeTab === 'admin' || activeTab === 'profile' || activeTab === 'brokers' || activeTab === 'registration') && (
          <AdminSettings
            userProfile={userProfile}
            setUserProfile={setUserProfile}
            brokers={brokers}
            setBrokers={setBrokers}
            initialTab={
              activeTab === 'brokers'
                ? 'brokers'
                : activeTab === 'profile' || activeTab === 'registration'
                ? 'profile'
                : 'profile'
            }
          />
        )}
      </main>

      {/* Footer (Desktop & Tablet) */}
      <footer className="hidden md:block border-t border-slate-800/80 bg-slate-950 p-4 text-center text-xs text-slate-400 font-mono">
        QuantumTrade AI Platform v4.2 • Institutional Algorithmic Engine & Smart Money Intelligence • Responsive Terminal
      </footer>

      {/* Mobile Bottom Navigation Bar (Android & iOS Phones) */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        signalsCount={signals.length}
        activeBotsCount={bots.filter((b) => b.status === 'RUNNING').length}
        userProfile={userProfile}
        simulatedMode={simulatedMode}
        setSimulatedMode={setSimulatedMode}
        autoTradeEnabled={autoTradeEnabled}
        setAutoTradeEnabled={setAutoTradeEnabled}
        onTriggerTestSignal={handleTriggerRandomTestSignal}
      />

      {/* Trade Confirmation Alert Modal */}
      {activeTradeAlert && (
        <TradeConfirmationModal
          signal={activeTradeAlert}
          brokers={brokers}
          userProfile={userProfile}
          onConfirm={handleConfirmTradeAlert}
          onReject={handleRejectTradeAlert}
          onClose={() => setActiveTradeAlert(null)}
        />
      )}

      {/* Risk Profiling Onboarding Modal */}
      {showOnboarding && (
        <OnboardingModal
          isOpen={showOnboarding}
          userProfile={userProfile}
          setUserProfile={setUserProfile}
          onClose={() => setShowOnboarding(false)}
        />
      )}

      {/* 24/7 Autonomous Offline Session Report Modal */}
      {showOfflineModal && activeOfflineReport && (
        <OfflineReportModal
          isOpen={showOfflineModal}
          report={activeOfflineReport}
          onClose={() => setShowOfflineModal(false)}
        />
      )}
    </div>
  );
}

export default App;
