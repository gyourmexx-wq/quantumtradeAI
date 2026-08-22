import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquareCode,
  Zap,
  Send,
  Sparkles,
  User,
  Bot,
  RefreshCw,
} from 'lucide-react';
import { queryQuantumCopilot } from '../services/apiClient';
import { UserProfile, Position, Asset } from '../types/trading';

interface QuantumCopilotProps {
  userProfile: UserProfile;
  positions: Position[];
  assets: Asset[];
}

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export const QuantumCopilot: React.FC<QuantumCopilotProps> = ({
  userProfile,
  positions,
  assets,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-1',
      sender: 'ai',
      text: `Hello! I am **QuantumAI Copilot**, your real-time institutional hedge fund assistant.

I continuously analyze order blocks, volume profile, liquidity sweeps, macro interest rates, and your active portfolio positions ($${userProfile.totalCapital.toLocaleString()}).

How can I assist your trading strategy today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsLoading(true);

    const historyForApi = messages.map((m) => ({
      role: m.sender === 'user' ? 'user' : 'model',
      text: m.text,
    }));

    const response = await queryQuantumCopilot({
      message: text,
      history: historyForApi,
      context: {
        symbol: assets[0]?.symbol || 'BTC/USD',
        price: assets[0]?.price || 96450,
        portfolioValue: `$${userProfile.totalCapital.toLocaleString()}`,
        openPnL: `+$${positions.reduce((acc, p) => acc + p.pnl, 0).toLocaleString()}`,
      },
    });

    const aiMsg: Message = {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      text: response.reply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, aiMsg]);
    setIsLoading(false);
  };

  const quickPrompts = [
    'Analyze my current active positions & risk exposure',
    'Identify ICT Order Block & FVG setups on BTC/USD',
    'Explain how Fed interest rates impact Tech Stocks',
    'Suggest portfolio rebalancing for maximum Sharpe ratio',
  ];

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col rounded-2xl bg-slate-900/90 border border-slate-800 overflow-hidden">
      {/* Copilot Header */}
      <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">QuantumAI Copilot Assistant</h2>
            <p className="text-xs text-slate-400">Institutional Market Analyst • Powered by Gemini 3.6 Flash</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span className="text-xs font-bold text-emerald-400">ONLINE</span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-5 overflow-y-auto space-y-4 scrollbar-thin">
        {messages.map((msg) => {
          const isAi = msg.sender === 'ai';
          return (
            <div key={msg.id} className={`flex items-start space-x-3 ${isAi ? '' : 'flex-row-reverse space-x-reverse'}`}>
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold ${
                  isAi ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-blue-600 text-white'
                }`}
              >
                {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-2xl p-4 rounded-2xl text-xs leading-relaxed space-y-2 ${
                  isAi
                    ? 'bg-slate-950 border border-slate-800 text-slate-200'
                    : 'bg-cyan-600 text-slate-950 font-medium'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>
                <div className="text-[10px] text-right opacity-60 font-mono mt-1">{msg.timestamp}</div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center space-x-3 text-xs text-cyan-400 font-semibold p-3 bg-slate-950 rounded-xl border border-slate-800 w-fit">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>QuantumAI is analyzing order blocks & generating response...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Quick Prompt Chips */}
      <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800/60 flex items-center space-x-2 overflow-x-auto scrollbar-none">
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(p)}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium whitespace-nowrap border border-slate-700/80 transition"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center space-x-3">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask QuantumAI about market setups, positions, or strategies..."
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-4 text-xs font-medium text-slate-100 focus:border-cyan-500 focus:outline-none"
        />
        <button
          onClick={() => handleSend()}
          disabled={isLoading || !inputText.trim()}
          className="p-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition shadow-md shadow-cyan-500/20 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
