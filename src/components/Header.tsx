import React, { useState, useRef } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Bot,
  Zap,
  BarChart2,
  Sliders,
  ShieldAlert,
  Globe,
  MessageSquareCode,
  BookOpen,
  User,
  Settings,
  Activity,
  RotateCcw,
  Bell,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Gauge,
} from 'lucide-react';
import { Asset, UserProfile } from '../types/trading';

interface HeaderProps {
  assets: Asset[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  onOpenOnboarding: () => void;
  simulatedMode: boolean;
  setSimulatedMode: (val: boolean) => void;
  onTriggerTestSignal?: () => void;
  autoTradeEnabled?: boolean;
  setAutoTradeEnabled?: (val: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  assets,
  activeTab,
  setActiveTab,
  userProfile,
  onOpenOnboarding,
  simulatedMode,
  setSimulatedMode,
  onTriggerTestSignal,
  autoTradeEnabled = false,
  setAutoTradeEnabled,
}) => {
  const [tickerSpeed, setTickerSpeed] = useState<'normal' | 'fast' | 'slow'>('normal');
  const [isTickerPaused, setIsTickerPaused] = useState<boolean>(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollManual = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -220 : 220;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const getSpeedClass = () => {
    if (isTickerPaused) return '';
    if (tickerSpeed === 'fast') return 'animate-marquee-fast';
    if (tickerSpeed === 'slow') return 'animate-marquee-slow';
    return 'animate-marquee';
  };

  // Duplicate assets to make infinite sliding seamless
  const slidingAssets = [...assets, ...assets, ...assets];

  const tabs = [
    { id: 'command', label: 'Command Center', icon: Activity },
    { id: 'intelligence', label: 'Pro Charts & AI', icon: BarChart2 },
    { id: 'bots', label: 'Trading Bots', icon: Bot, badge: 'AUTO' },
    { id: 'signals', label: 'AI Signals', icon: Zap, badge: '94%' },
    { id: 'strategy', label: 'Strategy Builder', icon: Sliders },
    { id: 'backtest', label: 'Backtesting', icon: RotateCcw },
    { id: 'portfolio', label: 'Portfolio & Risk', icon: ShieldAlert },
    { id: 'profile', label: 'Profile & Registration', icon: User, badge: 'VERIFIED' },
    { id: 'brokers', label: 'Broker APIs & Exchanges', icon: Settings },
    { id: 'news', label: 'News & Economic', icon: Globe },
    { id: 'copilot', label: 'AI Copilot', icon: MessageSquareCode, highlight: true },
    { id: 'journal', label: 'Journal & Social', icon: BookOpen },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 text-slate-100">
      {/* Top Live Sliding Ticker Bar */}
      <div className="bg-slate-900/95 border-b border-slate-800/80 py-1.5 px-3 text-xs flex items-center justify-between select-none relative z-20">
        {/* Fixed Left Header / Feed Controls */}
        <div className="flex items-center space-x-2 shrink-0 pr-3 border-r border-slate-800/80 bg-slate-900/95 z-10">
          <div className="flex items-center space-x-1.5 font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/30">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-[10px] tracking-wider uppercase">LIVE MARKET FEED</span>
          </div>

          {/* Play/Pause Slide */}
          <button
            onClick={() => setIsTickerPaused(!isTickerPaused)}
            className="p-1 rounded-md bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition"
            title={isTickerPaused ? 'Resume Sliding Feed' : 'Pause Sliding Feed'}
          >
            {isTickerPaused ? <Play className="w-3 h-3 text-emerald-400" /> : <Pause className="w-3 h-3 text-slate-400" />}
          </button>

          {/* Speed Toggle */}
          <button
            onClick={() => {
              if (tickerSpeed === 'normal') setTickerSpeed('fast');
              else if (tickerSpeed === 'fast') setTickerSpeed('slow');
              else setTickerSpeed('normal');
            }}
            className="px-1.5 py-0.5 rounded-md bg-slate-800/80 hover:bg-slate-700 text-[10px] font-mono text-cyan-300 font-bold border border-slate-700/60 transition"
            title="Toggle ticker slide speed"
          >
            {tickerSpeed === 'fast' ? '2.0x' : tickerSpeed === 'slow' ? '0.5x' : '1.0x'}
          </button>

          {/* Nudge left/right */}
          <div className="hidden sm:flex items-center space-x-0.5">
            <button
              onClick={() => scrollManual('left')}
              className="p-0.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
              title="Slide Left"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => scrollManual('right')}
              className="p-0.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
              title="Slide Right"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Continuous Sliding Marquee Stream */}
        <div
          ref={scrollRef}
          className="marquee-container relative overflow-hidden flex-1 mx-2 flex items-center h-7"
        >
          {/* Left & Right gradient edge fades */}
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-slate-900 to-transparent z-10 pointer-events-none"></div>
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-slate-900 to-transparent z-10 pointer-events-none"></div>

          <div className={`${getSpeedClass()} flex items-center space-x-5 py-0.5`}>
            {slidingAssets.map((ast, idx) => {
              const isPos = ast.change24h >= 0;
              return (
                <div
                  key={`${ast.symbol}-${idx}`}
                  onClick={() => setActiveTab('intelligence')}
                  className="flex items-center space-x-2.5 px-3 py-1 rounded-lg bg-slate-950/80 border border-slate-800/80 hover:border-cyan-500/60 hover:bg-slate-800/90 transition-all cursor-pointer group shrink-0 shadow-sm"
                  title={`Click to open ${ast.symbol} chart & AI telemetry`}
                >
                  <div className="flex items-center space-x-1.5">
                    <span className="font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                      {ast.symbol}
                    </span>
                    <span className="text-[9px] uppercase font-mono px-1 py-0.2 rounded bg-slate-800/80 text-slate-400">
                      {ast.category}
                    </span>
                  </div>

                  <span className="font-mono font-bold text-slate-200">
                    ${ast.price >= 1000 ? ast.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ast.price >= 1 ? ast.price.toFixed(2) : ast.price.toFixed(4)}
                  </span>

                  <span
                    className={`flex items-center text-[11px] font-mono font-bold px-1.5 py-0.2 rounded ${
                      isPos
                        ? 'text-emerald-400 bg-emerald-500/10'
                        : 'text-rose-400 bg-rose-500/10'
                    }`}
                  >
                    {isPos ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                    {isPos ? '+' : ''}
                    {ast.change24h.toFixed(2)}%
                  </span>

                  <span className="text-[9px] font-mono text-slate-500 hidden md:inline-block">
                    Vol: ${(ast.volume24h / 1000000).toFixed(1)}M
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Status & Execution Controls */}
        <div className="hidden lg:flex items-center space-x-3 shrink-0 pl-3 border-l border-slate-800/80 bg-slate-900/95 z-10">
          <div
            onClick={() => setActiveTab('bots')}
            className="flex items-center space-x-1.5 bg-emerald-950/60 hover:bg-emerald-900/60 px-2.5 py-0.5 rounded border border-emerald-500/40 cursor-pointer transition"
            title="24/7 Cloud Engine: Trading continues automatically while offline with minimum-risk safeguards"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[10px] font-bold text-emerald-300 font-mono">24/7 CLOUD: ACTIVE</span>
          </div>

          <div className="flex items-center space-x-2 bg-slate-800/60 px-2 py-0.5 rounded border border-slate-700/50">
            <span className="text-slate-400 text-[11px]">Mode:</span>
            <button
              onClick={() => setSimulatedMode(!simulatedMode)}
              className={`text-[10px] font-bold px-2 py-0.5 rounded transition-colors font-mono ${
                simulatedMode
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}
            >
              {simulatedMode ? 'PAPER' : 'LIVE BROKER'}
            </button>
          </div>

          <div className="flex items-center space-x-1 text-slate-400">
            <span className="font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/60 text-[10px] font-mono">
              {userProfile.tier}
            </span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between">
        <div className="flex items-center space-x-2.5 sm:space-x-3 cursor-pointer" onClick={() => setActiveTab('command')}>
          <div className="relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 shadow-lg shadow-cyan-500/20 border border-cyan-400/30 shrink-0">
            <Zap className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5 sm:h-3 sm:w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 sm:h-3 sm:w-3 bg-cyan-500"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-black text-base sm:text-xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-300">
                QUANTUM<span className="text-cyan-400">TRADE</span>
              </span>
              <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-widest bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.2 rounded">
                AI TERMINAL
              </span>
            </div>
            <p className="text-[9px] sm:text-[10px] text-slate-400 tracking-tight hidden sm:block">Institutional Autonomous Engine v4.2</p>
          </div>
        </div>

        <div className="flex items-center space-x-1.5 sm:space-x-3">
          {setAutoTradeEnabled && (
            <button
              onClick={() => setAutoTradeEnabled(!autoTradeEnabled)}
              className={`hidden md:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                autoTradeEnabled
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-500 shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
              title={
                autoTradeEnabled
                  ? 'Auto-Trade ON: Confirmed signals automatically proceed to trade'
                  : 'Auto-Trade OFF: Manual confirmation required before executing trades'
              }
            >
              <Zap className={`w-3.5 h-3.5 ${autoTradeEnabled ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
              <span>⚡ AUTO-TRADE: {autoTradeEnabled ? 'ON' : 'OFF'}</span>
            </button>
          )}

          {onTriggerTestSignal && (
            <button
              onClick={onTriggerTestSignal}
              className="hidden lg:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-cyan-950 hover:bg-cyan-900 text-cyan-300 font-bold text-xs border border-cyan-800 shadow-sm transition animate-pulse hover:animate-none"
              title="Simulate Live AI Signal Alert"
            >
              <Bell className="w-3.5 h-3.5 text-cyan-400" />
              <span>Simulate Signal Alert</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('profile')}
            className="hidden sm:flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 hover:border-slate-600 transition"
          >
            <User className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden md:inline">Profile & Account</span>
          </button>

          <button
            onClick={() => setActiveTab('copilot')}
            className="flex items-center space-x-1 sm:space-x-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-bold text-white shadow-md shadow-cyan-500/20 transition transform active:scale-95 min-h-[36px]"
          >
            <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="text-[11px] sm:text-xs">Ask AI</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs (Visible on Tablet and Laptop/Desktop) */}
      <div className="hidden md:block bg-slate-900/60 border-t border-slate-800/60">
        <div className="max-w-7xl mx-auto px-2 overflow-x-auto scrollbar-none flex items-center space-x-1 py-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150 relative min-h-[38px] ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-500/10 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[9px] font-extrabold bg-cyan-900/80 text-cyan-300 border border-cyan-700/60 px-1.5 py-0.2 rounded-full">
                    {tab.badge}
                  </span>
                )}
                {tab.highlight && !isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
