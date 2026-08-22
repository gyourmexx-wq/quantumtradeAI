import React, { useState, useEffect } from 'react';
import {
  BarChart2,
  TrendingUp,
  TrendingDown,
  Layers,
  Zap,
  ShieldAlert,
  Sparkles,
  Sliders,
  DollarSign,
  Clock,
  ChevronRight,
  RefreshCw,
  Eye,
  CheckCircle2,
} from 'lucide-react';
import { Asset, Candle, Position } from '../types/trading';
import { generateCandles } from '../services/mockMarketData';
import { fetchAIMarketAnalysis } from '../services/apiClient';

interface MarketIntelligenceProps {
  assets: Asset[];
  positions: Position[];
  setPositions: React.Dispatch<React.SetStateAction<Position[]>>;
}

export const MarketIntelligence: React.FC<MarketIntelligenceProps> = ({
  assets,
  positions,
  setPositions,
}) => {
  const [selectedSymbol, setSelectedSymbol] = useState('BTC/USD');
  const [timeframe, setTimeframe] = useState('1H');
  const [chartType, setChartType] = useState<'candle' | 'line'>('candle');

  // Overlays
  const [showOrderBlocks, setShowOrderBlocks] = useState(true);
  const [showFVG, setShowFVG] = useState(true);
  const [showSMA, setShowSMA] = useState(true);
  const [showRSI, setShowRSI] = useState(true);

  // Candles State
  const activeAsset = assets.find((a) => a.symbol === selectedSymbol) || assets[0];
  const [candles, setCandles] = useState<Candle[]>([]);

  // Execution State
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [tradeDirection, setTradeDirection] = useState<'LONG' | 'SHORT'>('LONG');
  const [leverage, setLeverage] = useState(10);
  const [positionSize, setPositionSize] = useState('1.5');
  const [stopLossPrice, setStopLossPrice] = useState('');
  const [takeProfitPrice, setTakeProfitPrice] = useState('');

  // AI Analysis State
  const [isAiScanning, setIsAiScanning] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<any>(null);

  useEffect(() => {
    const fresh = generateCandles(activeAsset.price, 36);
    setCandles(fresh);
    setStopLossPrice((activeAsset.price * (tradeDirection === 'LONG' ? 0.96 : 1.04)).toFixed(2));
    setTakeProfitPrice((activeAsset.price * (tradeDirection === 'LONG' ? 1.08 : 0.92)).toFixed(2));
  }, [selectedSymbol, timeframe]);

  useEffect(() => {
    setStopLossPrice((activeAsset.price * (tradeDirection === 'LONG' ? 0.96 : 1.04)).toFixed(2));
    setTakeProfitPrice((activeAsset.price * (tradeDirection === 'LONG' ? 1.08 : 0.92)).toFixed(2));
  }, [tradeDirection, activeAsset.price]);

  const handleRunAiScan = async () => {
    setIsAiScanning(true);
    const result = await fetchAIMarketAnalysis({
      symbol: activeAsset.symbol,
      assetType: activeAsset.category,
      price: activeAsset.price,
      timeframe,
      indicators: {
        rsi: activeAsset.rsi,
        macd: activeAsset.macd,
        orderBlocksEnabled: showOrderBlocks,
        fvgEnabled: showFVG,
      },
    });
    setAiAnalysisResult(result);
    setIsAiScanning(false);
  };

  const handleExecuteTrade = () => {
    const sizeNum = parseFloat(positionSize) || 1;
    const slNum = parseFloat(stopLossPrice) || activeAsset.price * 0.95;
    const tpNum = parseFloat(takeProfitPrice) || activeAsset.price * 1.05;

    const newPos: Position = {
      id: `pos-${Date.now()}`,
      symbol: activeAsset.symbol,
      assetType: activeAsset.category,
      type: tradeDirection,
      entryPrice: activeAsset.price,
      currentPrice: activeAsset.price,
      size: sizeNum,
      leverage,
      pnl: 0,
      pnlPercent: 0,
      stopLoss: slNum,
      takeProfit: tpNum,
      openTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setPositions([newPos, ...positions]);
    alert(`Order Executed! ${tradeDirection} ${sizeNum} ${activeAsset.symbol} @ $${activeAsset.price.toLocaleString()}`);
  };

  // Compute maximum high and minimum low for SVG candlestick normalization
  const minPrice = candles.length ? Math.min(...candles.map((c) => c.low)) : 1;
  const maxPrice = candles.length ? Math.max(...candles.map((c) => c.high)) : 2;
  const priceRange = maxPrice - minPrice || 1;

  return (
    <div className="space-y-6">
      {/* Top Asset & Controls Header */}
      <div className="p-3 sm:p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
        {/* Asset Switcher */}
        <div className="flex items-center space-x-2 overflow-x-auto scrollbar-none py-1 -mx-1 px-1">
          {assets.map((ast) => {
            const isSelected = ast.symbol === selectedSymbol;
            return (
              <button
                key={ast.symbol}
                onClick={() => setSelectedSymbol(ast.symbol)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 shrink-0 min-h-[38px] ${
                  isSelected
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-700'
                }`}
              >
                <span>{ast.symbol}</span>
                <span className={`text-[10px] font-mono ${ast.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'} ${isSelected ? 'text-slate-950 font-black' : ''}`}>
                  ${ast.price.toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>

        {/* Timeframe Bar */}
        <div className="flex items-center space-x-1 text-xs bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto overflow-x-auto">
          {['1M', '5M', '15M', '1H', '4H', '1D'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-bold transition min-h-[34px] ${
                timeframe === tf
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Main Chart + Order Execution + AI Intelligence Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Pro Chart & Overlays (3 Cols on Laptop, full width on phone/tablet) */}
        <div className="lg:col-span-3 p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <span className="text-lg sm:text-xl font-black text-slate-100">{activeAsset.symbol}</span>
              <span className="text-xs sm:text-sm font-mono font-bold text-cyan-400">${activeAsset.price.toLocaleString()}</span>
              <span
                className={`text-[10px] sm:text-xs font-bold font-mono px-1.5 sm:px-2 py-0.5 rounded ${
                  activeAsset.change24h >= 0
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-rose-500/20 text-rose-400'
                }`}
              >
                {activeAsset.change24h >= 0 ? '+' : ''}
                {activeAsset.change24h.toFixed(2)}%
              </span>
            </div>

            {/* Smart Money Concept & Indicator Toggles */}
            <div className="flex items-center space-x-1.5 text-xs overflow-x-auto py-0.5">
              <button
                onClick={() => setShowOrderBlocks(!showOrderBlocks)}
                className={`px-2 sm:px-2.5 py-1 rounded-lg font-semibold border transition text-[10px] sm:text-xs whitespace-nowrap min-h-[32px] ${
                  showOrderBlocks
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                    : 'bg-slate-950 border-slate-800 text-slate-500'
                }`}
              >
                Order Blocks (ICT)
              </button>
              <button
                onClick={() => setShowFVG(!showFVG)}
                className={`px-2 sm:px-2.5 py-1 rounded-lg font-semibold border transition text-[10px] sm:text-xs whitespace-nowrap min-h-[32px] ${
                  showFVG
                    ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
                    : 'bg-slate-950 border-slate-800 text-slate-500'
                }`}
              >
                Fair Value Gap
              </button>
              <button
                onClick={() => setShowSMA(!showSMA)}
                className={`px-2 sm:px-2.5 py-1 rounded-lg font-semibold border transition text-[10px] sm:text-xs whitespace-nowrap min-h-[32px] ${
                  showSMA
                    ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                    : 'bg-slate-950 border-slate-800 text-slate-500'
                }`}
              >
                EMA 20/50
              </button>
            </div>
          </div>

          {/* Interactive SVG Candlestick Chart */}
          <div className="relative h-64 sm:h-80 md:h-[360px] w-full bg-slate-950 rounded-xl p-3 sm:p-4 border border-slate-800/80 overflow-hidden">
            {/* Chart Grid Lines */}
            <div className="absolute inset-0 flex flex-col justify-between p-4 pointer-events-none opacity-20">
              <div className="border-b border-slate-700 text-[10px] font-mono text-slate-500">${maxPrice.toFixed(2)}</div>
              <div className="border-b border-slate-700 text-[10px] font-mono text-slate-500">${((maxPrice + minPrice) / 2).toFixed(2)}</div>
              <div className="border-b border-slate-700 text-[10px] font-mono text-slate-500">${minPrice.toFixed(2)}</div>
            </div>

            {/* SVG Candlestick Bars */}
            <svg className="w-full h-full overflow-visible">
              {candles.map((c, i) => {
                const widthPercent = 100 / candles.length;
                const x = (i + 0.5) * widthPercent;

                const isBull = c.close >= c.open;
                const topPrice = Math.max(c.open, c.close);
                const bottomPrice = Math.min(c.open, c.close);

                // Y coordinates calculation (0 at top, 100 at bottom)
                const yHigh = 100 - ((c.high - minPrice) / priceRange) * 85 - 5;
                const yLow = 100 - ((c.low - minPrice) / priceRange) * 85 - 5;
                const yBodyTop = 100 - ((topPrice - minPrice) / priceRange) * 85 - 5;
                const yBodyBottom = 100 - ((bottomPrice - minPrice) / priceRange) * 85 - 5;
                const bodyHeight = Math.max(Math.abs(yBodyBottom - yBodyTop), 1);

                return (
                  <g key={i}>
                    {/* High-Low Wick */}
                    <line
                      x1={`${x}%`}
                      y1={`${yHigh}%`}
                      x2={`${x}%`}
                      y2={`${yLow}%`}
                      stroke={isBull ? '#10b981' : '#ef4444'}
                      strokeWidth="1.5"
                    />

                    {/* Candlestick Body */}
                    <rect
                      x={`calc(${x}% - 6px)`}
                      y={`${yBodyTop}%`}
                      width="12px"
                      height={`${bodyHeight}%`}
                      fill={isBull ? '#10b981' : '#ef4444'}
                      rx="1"
                    />

                    {/* Order Block Overlay Box */}
                    {showOrderBlocks && c.orderBlock === 'BULLISH_OB' && (
                      <rect
                        x={`calc(${x}% - 14px)`}
                        y={`${yBodyTop - 4}%`}
                        width="28px"
                        height="18%"
                        fill="#10b981"
                        fillOpacity="0.25"
                        stroke="#10b981"
                        strokeWidth="1"
                        rx="3"
                      />
                    )}
                    {showFVG && c.orderBlock === 'FVG' && (
                      <rect
                        x={`calc(${x}% - 14px)`}
                        y={`${yBodyTop - 2}%`}
                        width="36px"
                        height="12%"
                        fill="#06b6d4"
                        fillOpacity="0.3"
                        stroke="#06b6d4"
                        strokeWidth="1"
                        strokeDasharray="2,2"
                        rx="2"
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Live Price Tag */}
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-emerald-500 text-slate-950 font-mono font-black text-xs px-2 py-1 rounded shadow-lg shadow-emerald-500/30 border border-emerald-300">
              ${activeAsset.price.toLocaleString()}
            </div>
          </div>

          {/* Indicators Summary Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">RSI (14)</span>
              <span className="font-mono font-bold text-cyan-400">{activeAsset.rsi} (Bullish Momentum)</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">MACD Line</span>
              <span className="font-mono font-bold text-emerald-400">{activeAsset.macd}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">24h Volume</span>
              <span className="font-mono font-bold text-slate-200">{activeAsset.volume24h}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Market Structure</span>
              <span className="font-mono font-bold text-emerald-400">Bullish MSS Confirmed</span>
            </div>
          </div>
        </div>

        {/* Order Execution Panel (1 Col) */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Order Execution Engine</span>
          </h2>

          {/* Long / Short Toggle */}
          <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setTradeDirection('LONG')}
              className={`py-2 rounded-lg font-bold text-xs transition ${
                tradeDirection === 'LONG'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              BUY / LONG
            </button>
            <button
              onClick={() => setTradeDirection('SHORT')}
              className={`py-2 rounded-lg font-bold text-xs transition ${
                tradeDirection === 'SHORT'
                  ? 'bg-rose-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              SELL / SHORT
            </button>
          </div>

          {/* Leverage Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-slate-300 font-semibold">
              <span>Leverage</span>
              <span className="text-cyan-400 font-mono font-bold">{leverage}x</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={leverage}
              onChange={(e) => setLeverage(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          {/* Position Size Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Position Size</label>
            <input
              type="number"
              value={positionSize}
              onChange={(e) => setPositionSize(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          {/* Stop Loss & Take Profit */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-rose-400 mb-1">Stop Loss ($)</label>
              <input
                type="text"
                value={stopLossPrice}
                onChange={(e) => setStopLossPrice(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-1.5 px-2.5 text-xs font-mono text-slate-100 focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-emerald-400 mb-1">Take Profit ($)</label>
              <input
                type="text"
                value={takeProfitPrice}
                onChange={(e) => setTakeProfitPrice(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-1.5 px-2.5 text-xs font-mono text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Execute Button */}
          <button
            onClick={handleExecuteTrade}
            className={`w-full py-3 rounded-xl font-black text-sm tracking-wide transition shadow-lg ${
              tradeDirection === 'LONG'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white shadow-emerald-500/20'
                : 'bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 text-white shadow-rose-500/20'
            }`}
          >
            EXECUTE {tradeDirection} {activeAsset.symbol}
          </button>
        </div>
      </div>

      {/* AI Market Intelligence Engine Response Panel */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-cyan-500/30 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Quantum AI Institutional Market Analysis</h2>
              <p className="text-xs text-slate-400">Deep neural scan combining Smart Money Concepts, Order Blocks, and Volume Profile</p>
            </div>
          </div>

          <button
            onClick={handleRunAiScan}
            disabled={isAiScanning}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-bold text-white shadow-md shadow-cyan-500/20 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isAiScanning ? 'animate-spin' : ''}`} />
            <span>{isAiScanning ? 'Scanning Market...' : 'Run Quantum AI Analysis'}</span>
          </button>
        </div>

        {/* AI Output Result */}
        {aiAnalysisResult ? (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-3">
                <span className="font-bold text-slate-100 text-sm">{aiAnalysisResult.symbol} Scan</span>
                <span
                  className={`px-2.5 py-0.5 rounded font-black text-xs uppercase ${
                    aiAnalysisResult.bias === 'BULLISH'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  {aiAnalysisResult.bias} BIAS
                </span>
              </div>
              <span className="text-cyan-400 font-mono font-bold bg-cyan-950 px-2.5 py-1 rounded border border-cyan-800">
                Confidence: {aiAnalysisResult.confidence}%
              </span>
            </div>

            <p className="text-slate-200 text-xs leading-relaxed">{aiAnalysisResult.summary}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2 p-3 rounded-lg bg-slate-900 border border-slate-800">
                <div className="font-bold text-cyan-400">Institutional Tech Setup</div>
                <div className="text-slate-300">
                  <strong>Smart Money Bias:</strong> {aiAnalysisResult.technicalAnalysis?.smartMoneyBias}
                </div>
                <div className="text-slate-300">
                  <strong>Key Order Blocks:</strong>{' '}
                  {aiAnalysisResult.technicalAnalysis?.orderBlocks
                    ?.map((ob: any) => `${ob.type} @ $${ob.price}`)
                    .join(', ')}
                </div>
              </div>

              <div className="space-y-2 p-3 rounded-lg bg-slate-900 border border-slate-800">
                <div className="font-bold text-emerald-400">Recommended Trade Parameters</div>
                <div className="grid grid-cols-2 gap-2 text-slate-300 font-mono">
                  <div>Entry: ${aiAnalysisResult.tradeSetup?.entry}</div>
                  <div>Stop Loss: ${aiAnalysisResult.tradeSetup?.stopLoss}</div>
                  <div>TP1: ${aiAnalysisResult.tradeSetup?.takeProfit1}</div>
                  <div>Risk/Reward: {aiAnalysisResult.tradeSetup?.riskRewardRatio}</div>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-cyan-950/40 border border-cyan-800/50 text-slate-300">
              <span className="font-bold text-cyan-300 block mb-1">AI Reasoning Explanation:</span>
              {aiAnalysisResult.aiReasoning}
            </div>
          </div>
        ) : (
          <div className="p-8 text-center bg-slate-950/60 rounded-xl border border-slate-800/80 text-slate-400 text-xs">
            Click <strong className="text-cyan-400">"Run Quantum AI Analysis"</strong> to generate deep institutional market predictions powered by server-side Gemini 3.6 Flash.
          </div>
        )}
      </div>
    </div>
  );
};
