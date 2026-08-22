import React, { useState } from 'react';
import {
  Globe,
  Newspaper,
  Calendar,
  Sparkles,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { EconomicEvent, NewsArticle } from '../types/trading';
import { INITIAL_ECONOMIC_EVENTS, INITIAL_NEWS } from '../services/mockMarketData';
import { fetchAINewsSentiment } from '../services/apiClient';

export const EconomicNewsCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'calendar' | 'news'>('news');
  const [news, setNews] = useState<NewsArticle[]>(INITIAL_NEWS);
  const [events, setEvents] = useState<EconomicEvent[]>(INITIAL_ECONOMIC_EVENTS);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSentimentResult, setAiSentimentResult] = useState<any>(null);

  const handleAnalyzeNews = async () => {
    setIsAnalyzing(true);
    const headlines = news.map((n) => n.title);
    const result = await fetchAINewsSentiment(headlines);
    setAiSentimentResult(result);
    setIsAnalyzing(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Globe className="w-6 h-6 text-cyan-400" />
            <h1 className="text-xl font-bold text-slate-100">Economic Intelligence & Sentiment Center</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Global economic releases, central bank policy tracking, and AI financial news sentiment scoring
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-1.5 text-xs bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('news')}
            className={`px-4 py-1.5 rounded-lg font-bold transition ${
              activeTab === 'news' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            News Sentiment
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`px-4 py-1.5 rounded-lg font-bold transition ${
              activeTab === 'calendar' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Economic Calendar
          </button>
        </div>
      </div>

      {activeTab === 'news' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Headlines List (2 Cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                <Newspaper className="w-4 h-4 text-cyan-400" />
                <span>Market-Moving Global Headlines</span>
              </h2>

              <button
                onClick={handleAnalyzeNews}
                disabled={isAnalyzing}
                className="flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-bold text-white shadow-md transition disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
                <span>{isAnalyzing ? 'Scoring Sentiment...' : 'Analyze News with Gemini AI'}</span>
              </button>
            </div>

            <div className="space-y-3">
              {news.map((item) => {
                const isBull = item.sentiment === 'BULLISH';
                return (
                  <div key={item.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 space-y-2 transition">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-cyan-400">{item.source}</span>
                      <span className="text-slate-500">{item.time}</span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-100">{item.title}</h3>

                    <p className="text-xs text-slate-300 leading-relaxed">{item.summary}</p>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
                      <span
                        className={`font-bold px-2 py-0.5 rounded ${
                          isBull
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {item.sentiment} ({item.sentimentScore} / 100)
                      </span>
                      <span className="text-slate-400">Impact Score: <strong className="text-slate-200">{item.impactScore}</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Sentiment Summary Panel (1 Col) */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-cyan-500/30 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <h3 className="text-base font-bold text-slate-100">Quantum AI Sentiment Report</h3>
            </div>

            {aiSentimentResult ? (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-slate-400">Overall Market Sentiment</span>
                  <span className="font-black text-emerald-400 text-sm">{aiSentimentResult.overallSentiment}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center font-mono">
                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Sentiment Score</span>
                    <span className="text-cyan-400 font-bold text-base">{aiSentimentResult.sentimentScore} / 100</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Market Impact</span>
                    <span className="text-emerald-400 font-bold text-base">{aiSentimentResult.marketImpact}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="font-bold text-slate-200">Institutional Key Takeaways:</span>
                  <ul className="list-disc list-inside text-slate-300 space-y-1">
                    {aiSentimentResult.keyTakeaways?.map((t: string, i: number) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center bg-slate-950/60 rounded-xl border border-slate-800 text-slate-400 text-xs">
                Click <strong className="text-cyan-400">"Analyze News with Gemini AI"</strong> to generate aggregated market sentiment scoring.
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Calendar Tab */
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-cyan-400" />
            <span>Global Economic Event Schedule</span>
          </h2>

          <div className="space-y-3">
            {events.map((ev) => (
              <div key={ev.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="font-bold text-slate-100">{ev.title}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">
                      {ev.country} ({ev.currency})
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                      ev.impact === 'HIGH' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    {ev.impact} IMPACT
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 font-mono text-slate-400 pt-1">
                  <div>Time: <strong className="text-slate-200">{ev.time}</strong></div>
                  <div>Forecast: <strong className="text-slate-200">{ev.forecast}</strong></div>
                  <div>Previous: <strong className="text-slate-200">{ev.previous}</strong></div>
                </div>

                {ev.aiAnalysis && (
                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                    <strong className="text-cyan-400">AI Volatility Forecast:</strong> {ev.aiAnalysis}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
