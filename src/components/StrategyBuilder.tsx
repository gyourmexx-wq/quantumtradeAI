import React, { useState } from 'react';
import {
  Sliders,
  Plus,
  Trash2,
  Sparkles,
  RefreshCw,
  ShoppingBag,
  Download,
  Star,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import { CustomStrategy } from '../types/trading';
import { fetchAIStrategyOptimize } from '../services/apiClient';

interface StrategyBuilderProps {
  strategies: CustomStrategy[];
  setStrategies: React.Dispatch<React.SetStateAction<CustomStrategy[]>>;
}

export const StrategyBuilder: React.FC<StrategyBuilderProps> = ({ strategies, setStrategies }) => {
  const [activeTab, setActiveTab] = useState<'builder' | 'marketplace'>('builder');

  // Strategy Builder Form
  const [stratName, setStratName] = useState('ICT Bullish Order Block + Volume Delta');
  const [targetAsset, setTargetAsset] = useState('Crypto / Forex');
  const [timeframe, setTimeframe] = useState('15M');
  const [conditions, setConditions] = useState([
    { indicator: 'RSI (14)', operator: 'Is Less Than', value: '42' },
    { indicator: '4H Order Block', operator: 'Price In Zone', value: 'Bullish OB' },
    { indicator: 'Volume Delta', operator: 'Crosses Above', value: '2.0x SMA' },
  ]);

  const [isOptimizing, setIsOptimizing] = useState(false);
  const [aiOptimizationResult, setAiOptimizationResult] = useState<any>(null);

  const handleAddCondition = () => {
    setConditions([...conditions, { indicator: 'MACD (12,26,9)', operator: 'Crosses Above Zero', value: '0' }]);
  };

  const handleRemoveCondition = (idx: number) => {
    setConditions(conditions.filter((_, i) => i !== idx));
  };

  const handleRunAiOptimizer = async () => {
    setIsOptimizing(true);
    const result = await fetchAIStrategyOptimize({
      strategyName: stratName,
      targetAsset,
      conditions,
    });
    setAiOptimizationResult(result);
    setIsOptimizing(false);
  };

  const handleSaveStrategy = () => {
    const newStrat: CustomStrategy = {
      id: `strat-${Date.now()}`,
      name: stratName,
      targetAsset,
      timeframe,
      conditions,
      action: 'BUY',
      riskReward: '1 : 3.2',
      winRate: 78.5,
      status: 'ACTIVE',
      author: 'You',
      downloads: 0,
      price: 'Free',
    };
    setStrategies([newStrat, ...strategies]);
    alert(`Strategy "${stratName}" saved and deployed to your active strategy registry!`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Sliders className="w-6 h-6 text-cyan-400" />
            <h1 className="text-xl font-bold text-slate-100">No-Code AI Strategy Builder & Marketplace</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Construct custom algorithmic trading strategies or optimize existing rules using Gemini 3.6 Flash
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-1.5 text-xs bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('builder')}
            className={`px-4 py-1.5 rounded-lg font-bold transition ${
              activeTab === 'builder' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Algorithm Builder
          </button>
          <button
            onClick={() => setActiveTab('marketplace')}
            className={`px-4 py-1.5 rounded-lg font-bold transition ${
              activeTab === 'marketplace' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Strategy Marketplace
          </button>
        </div>
      </div>

      {activeTab === 'builder' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Builder Configurator (2 Cols) */}
          <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-5">
            <h2 className="text-base font-bold text-slate-100">Configure Strategy Rules</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Strategy Title</label>
                <input
                  type="text"
                  value={stratName}
                  onChange={(e) => setStratName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-bold text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Asset Class</label>
                <input
                  type="text"
                  value={targetAsset}
                  onChange={(e) => setTargetAsset(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-bold text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Execution Timeframe</label>
                <select
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                >
                  <option>1M</option>
                  <option>5M</option>
                  <option>15M</option>
                  <option>1H</option>
                  <option>4H</option>
                  <option>1D</option>
                </select>
              </div>
            </div>

            {/* Conditions List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Entry & Re-entry Conditions</span>
                <button
                  onClick={handleAddCondition}
                  className="flex items-center space-x-1 text-xs text-cyan-400 hover:underline font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Condition Rule</span>
                </button>
              </div>

              {conditions.map((cond, idx) => (
                <div key={idx} className="flex items-center space-x-2 p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-xs font-mono font-bold text-slate-500 w-6">#{idx + 1}</span>
                  <input
                    type="text"
                    value={cond.indicator}
                    onChange={(e) => {
                      const copy = [...conditions];
                      copy[idx].indicator = e.target.value;
                      setConditions(copy);
                    }}
                    className="bg-slate-900 border border-slate-800 rounded-lg py-1.5 px-2.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none flex-1"
                  />
                  <input
                    type="text"
                    value={cond.operator}
                    onChange={(e) => {
                      const copy = [...conditions];
                      copy[idx].operator = e.target.value;
                      setConditions(copy);
                    }}
                    className="bg-slate-900 border border-slate-800 rounded-lg py-1.5 px-2.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none flex-1"
                  />
                  <input
                    type="text"
                    value={cond.value}
                    onChange={(e) => {
                      const copy = [...conditions];
                      copy[idx].value = e.target.value;
                      setConditions(copy);
                    }}
                    className="bg-slate-900 border border-slate-800 rounded-lg py-1.5 px-2.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none flex-1"
                  />
                  <button
                    onClick={() => handleRemoveCondition(idx)}
                    className="p-1 text-slate-500 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center space-x-3 pt-3 border-t border-slate-800">
              <button
                onClick={handleRunAiOptimizer}
                disabled={isOptimizing}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-bold text-white shadow-md shadow-cyan-500/20 transition disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isOptimizing ? 'animate-spin' : ''}`} />
                <span>{isOptimizing ? 'AI Optimizing Rules...' : 'Auto-Optimize Strategy with AI'}</span>
              </button>

              <button
                onClick={handleSaveStrategy}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-slate-950 transition shadow-md shadow-emerald-500/20"
              >
                Save & Deploy Strategy
              </button>
            </div>
          </div>

          {/* AI Optimization Feedback Panel (1 Col) */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-cyan-500/30 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <h3 className="text-base font-bold text-slate-100">AI Optimization Report</h3>
            </div>

            {aiOptimizationResult ? (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
                <div className="font-bold text-cyan-300 text-sm">{aiOptimizationResult.optimizedName}</div>

                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-slate-900 border border-slate-800 font-mono">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Estimated Win Rate</span>
                    <span className="text-emerald-400 font-bold">{aiOptimizationResult.winRateEstimate}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Sharpe Delta</span>
                    <span className="text-cyan-400 font-bold">{aiOptimizationResult.sharpeRatioImprovement}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="font-bold text-slate-200">AI Recommendations:</span>
                  <ul className="list-disc list-inside text-slate-300 space-y-1">
                    {aiOptimizationResult.recommendations?.map((rec: string, i: number) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center bg-slate-950/60 rounded-xl border border-slate-800 text-slate-400 text-xs">
                Click <strong className="text-cyan-400">"Auto-Optimize Strategy with AI"</strong> to let Gemini fine-tune your parameters and simulate win rate uplift.
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Marketplace Tab */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {strategies.map((strat) => (
            <div key={strat.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 hover:border-cyan-500/40 transition">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-100 text-sm">{strat.name}</span>
                <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                  {strat.price || 'Free'}
                </span>
              </div>

              <div className="text-xs text-slate-400">
                Created by <span className="text-slate-200 font-semibold">{strat.author || 'Quantum AI Lab'}</span> • {strat.targetAsset}
              </div>

              <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-slate-500 block">Win Rate</span>
                  <span className="text-emerald-400 font-bold">{strat.winRate}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Risk / Reward</span>
                  <span className="text-cyan-400 font-bold">{strat.riskReward}</span>
                </div>
              </div>

              <button
                onClick={() => alert(`Imported "${strat.name}" to your workspace!`)}
                className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 transition"
              >
                <Download className="w-4 h-4 text-cyan-400" />
                <span>Download Strategy ({strat.downloads || 420})</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
