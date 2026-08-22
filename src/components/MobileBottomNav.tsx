import React, { useState } from 'react';
import {
  Activity,
  BarChart2,
  Bot,
  Zap,
  MoreHorizontal,
  ShieldAlert,
  Globe,
  Sliders,
  History,
  BookOpen,
  Settings,
  Bell,
  X,
  Sparkles,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { UserProfile } from '../types/trading';

interface MobileBottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  signalsCount?: number;
  activeBotsCount?: number;
  userProfile: UserProfile;
  simulatedMode: boolean;
  setSimulatedMode: (sim: boolean) => void;
  autoTradeEnabled: boolean;
  setAutoTradeEnabled?: (enabled: boolean) => void;
  onTriggerTestSignal?: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  signalsCount = 0,
  activeBotsCount = 0,
  userProfile,
  simulatedMode,
  setSimulatedMode,
  autoTradeEnabled,
  setAutoTradeEnabled,
  onTriggerTestSignal,
}) => {
  const [showMoreDrawer, setShowMoreDrawer] = useState<boolean>(false);

  const primaryTabs = [
    { id: 'command', label: 'Command', icon: Activity },
    { id: 'intelligence', label: 'Charts & AI', icon: BarChart2 },
    { id: 'signals', label: 'Signals', icon: Zap, badge: signalsCount > 0 ? signalsCount : undefined },
    { id: 'bots', label: 'Bots', icon: Bot, pulse: activeBotsCount > 0 },
  ];

  const moreMenuItems = [
    {
      id: 'copilot',
      label: 'Quantum AI Copilot',
      desc: 'Real-time assistant for SMC & order block analysis',
      icon: Sparkles,
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
    },
    {
      id: 'portfolio',
      label: 'Portfolio & Risk Engine',
      desc: 'Drawdown circuit breakers, Kelly sizing & allocations',
      icon: ShieldAlert,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
    },
    {
      id: 'news',
      label: 'Economic News & Blackouts',
      desc: 'Live high-impact macro feeds (FOMC, CPI, NFP)',
      icon: Globe,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    },
    {
      id: 'strategy',
      label: 'Algorithmic Strategy Builder',
      desc: 'Visual node editor for custom indicators & triggers',
      icon: Sliders,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
    },
    {
      id: 'backtest',
      label: 'Backtesting Engine',
      desc: 'Historical simulation with Monte Carlo metrics',
      icon: History,
      color: 'text-teal-400 bg-teal-500/10 border-teal-500/30',
    },
    {
      id: 'journal',
      label: 'Trade Journal & Analytics',
      desc: 'Auto-logging, emotion tracker & copy trading',
      icon: BookOpen,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    },
    {
      id: 'admin',
      label: 'Brokers & Account Settings',
      desc: 'API keys, risk profile & exchange endpoints',
      icon: Settings,
      color: 'text-slate-300 bg-slate-800 border-slate-700',
    },
  ];

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setShowMoreDrawer(false);
  };

  const isMoreActive = moreMenuItems.some((m) => m.id === activeTab);

  return (
    <>
      {/* Fixed Bottom Navigation Bar for Mobile Phones */}
      <nav
        aria-label="Mobile Navigation Bar"
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-slate-950/95 backdrop-blur-xl border-t border-slate-800/90 pb-safe px-1.5 pt-1 shadow-2xl"
      >
        <div className="grid grid-cols-5 items-center justify-around">
          {primaryTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all duration-150 active:scale-95 min-h-[48px] ${
                  isActive
                    ? 'text-cyan-400 font-bold bg-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-cyan-400 scale-110' : 'text-slate-400'}`} />
                  {tab.badge && (
                    <span className="absolute -top-1 -right-2.5 px-1.5 py-0.2 text-[9px] font-black bg-cyan-500 text-slate-950 rounded-full leading-none shadow-sm">
                      {tab.badge}
                    </span>
                  )}
                  {tab.pulse && (
                    <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  )}
                </div>
                <span className="text-[10px] mt-1 tracking-tight leading-none whitespace-nowrap">
                  {tab.label}
                </span>
                {isActive && (
                  <span className="w-1 h-1 rounded-full bg-cyan-400 mt-0.5"></span>
                )}
              </button>
            );
          })}

          {/* More Menu Trigger */}
          <button
            onClick={() => setShowMoreDrawer(true)}
            className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all duration-150 active:scale-95 min-h-[48px] ${
              isMoreActive || showMoreDrawer
                ? 'text-cyan-400 font-bold bg-cyan-500/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <MoreHorizontal className={`w-5 h-5 ${isMoreActive ? 'text-cyan-400' : 'text-slate-400'}`} />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
            </div>
            <span className="text-[10px] mt-1 tracking-tight leading-none">More</span>
            {isMoreActive && (
              <span className="w-1 h-1 rounded-full bg-cyan-400 mt-0.5"></span>
            )}
          </button>
        </div>
      </nav>

      {/* Slide-Up Bottom Sheet Drawer for Additional Modules */}
      {showMoreDrawer && (
        <div className="fixed inset-0 z-50 md:hidden bg-slate-950/80 backdrop-blur-md flex flex-col justify-end animate-fade-in">
          <div
            className="flex-1 w-full"
            onClick={() => setShowMoreDrawer(false)}
          />

          <div className="w-full max-h-[85vh] bg-slate-900 border-t border-slate-700/80 rounded-t-3xl p-4 shadow-2xl flex flex-col overflow-hidden pb-safe">
            {/* Drawer Drag Pill & Header */}
            <div className="flex flex-col items-center mb-3">
              <div className="w-12 h-1.5 bg-slate-700 rounded-full mb-3"></div>
              <div className="w-full flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">Quantum Trading Suite</h3>
                    <p className="text-[10px] text-slate-400">All tools & institutional settings</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowMoreDrawer(false)}
                  className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Action Switches Bar */}
            <div className="grid grid-cols-2 gap-2 mb-3 bg-slate-950 p-2.5 rounded-2xl border border-slate-800">
              <div className="flex flex-col space-y-1">
                <span className="text-[10px] text-slate-400 font-semibold">Execution Routing:</span>
                <button
                  onClick={() => setSimulatedMode(!simulatedMode)}
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-bold font-mono transition border ${
                    simulatedMode
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  }`}
                >
                  {simulatedMode ? '🟡 PAPER SIMULATION' : '🟢 LIVE BROKER'}
                </button>
              </div>

              {setAutoTradeEnabled && (
                <div className="flex flex-col space-y-1">
                  <span className="text-[10px] text-slate-400 font-semibold">Auto-Execute Signals:</span>
                  <button
                    onClick={() => setAutoTradeEnabled(!autoTradeEnabled)}
                    className={`py-1.5 px-2 rounded-lg text-[10px] font-bold font-mono transition border ${
                      autoTradeEnabled
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-500'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    ⚡ {autoTradeEnabled ? 'AUTOTRADE: ON' : 'AUTOTRADE: OFF'}
                  </button>
                </div>
              )}
            </div>

            {onTriggerTestSignal && (
              <button
                onClick={() => {
                  onTriggerTestSignal();
                  setShowMoreDrawer(false);
                }}
                className="mb-3 w-full py-2 px-3 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-800 text-cyan-300 font-bold text-xs flex items-center justify-center space-x-2 transition"
              >
                <Bell className="w-3.5 h-3.5 text-cyan-400" />
                <span>Simulate Real-Time Signal Alert</span>
              </button>
            )}

            {/* Navigation List */}
            <div className="overflow-y-auto space-y-1.5 max-h-[48vh] pr-1">
              {moreMenuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleTabClick(item.id)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition ${
                      isActive
                        ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                        : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/60 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg border ${item.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-100">{item.label}</div>
                        <div className="text-[10px] text-slate-400">{item.desc}</div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                  </button>
                );
              })}
            </div>

            {/* User Account Snippet */}
            <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span className="font-mono text-slate-300 font-bold">
                  Equity: ${userProfile.totalCapital.toLocaleString()}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800 text-[10px] font-mono text-cyan-400 font-bold">
                {userProfile.tier} TIER
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
