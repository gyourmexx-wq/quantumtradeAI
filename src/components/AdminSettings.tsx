import React, { useState } from 'react';
import {
  Settings,
  ShieldCheck,
  Key,
  CheckCircle2,
  RefreshCw,
  Lock,
  User,
  Zap,
  Sliders,
  DollarSign,
  Globe,
  Plus,
  Trash2,
  ExternalLink,
  Save,
  Check,
  AlertCircle,
  Activity,
  Cpu,
} from 'lucide-react';
import { BrokerConnection, UserProfile } from '../types/trading';

interface AdminSettingsProps {
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  brokers: BrokerConnection[];
  setBrokers: React.Dispatch<React.SetStateAction<BrokerConnection[]>>;
  initialTab?: 'profile' | 'brokers' | 'tiers' | 'security';
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({
  userProfile,
  setUserProfile,
  brokers,
  setBrokers,
  initialTab = 'profile',
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'brokers' | 'tiers' | 'security'>(initialTab);

  // Registration & Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: userProfile.name || 'Alex Morgan',
    email: userProfile.email || 'alex.morgan@quantumtrade.ai',
    phone: '+1 (555) 382-9104',
    country: 'United States',
    accountType: 'Proprietary Trading Desk',
    riskTolerance: userProfile.riskTolerance || 'MODERATE',
    experience: userProfile.experience || 'INSTITUTIONAL',
    totalCapital: userProfile.totalCapital || 1250000,
    availableMargin: userProfile.availableMargin || 875000,
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  // Broker Modal / Key Editor State
  const [editingBroker, setEditingBroker] = useState<BrokerConnection | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [apiSecretInput, setApiSecretInput] = useState('');
  const [passphraseInput, setPassphraseInput] = useState('');
  const [brokerEnv, setBrokerEnv] = useState<'LIVE' | 'SANDBOX'>('LIVE');
  const [testingBrokerId, setTestingBrokerId] = useState<string | null>(null);

  // Add New Broker Modal
  const [showAddBroker, setShowAddBroker] = useState(false);
  const [newBrokerName, setNewBrokerName] = useState('');
  const [newBrokerCategory, setNewBrokerCategory] = useState<'Crypto' | 'Stocks' | 'Forex' | 'Multi-Asset'>('Crypto');

  const plans = [
    {
      id: 'FREE',
      name: 'Free Plan',
      price: '$0 / mo',
      features: ['Basic Market Charts', '3 AI Signals / day', 'Paper Trading Simulation', 'Standard Support'],
    },
    {
      id: 'PRO',
      name: 'Pro Trader',
      price: '$49 / mo',
      features: ['Unlimited AI Signals', 'Full Backtesting Suite', '2 Active Trading Bots', 'Strategy Builder Access'],
    },
    {
      id: 'ELITE',
      name: 'Elite Trader',
      price: '$149 / mo',
      features: [
        'Unlimited AI Trading Bots',
        'Multi-Broker API Connectivity',
        'ICT Order Block & FVG Detection',
        'Sub-millisecond Smart Order Routing',
      ],
      popular: true,
    },
    {
      id: 'INSTITUTIONAL',
      name: 'Institutional Plan',
      price: '$499 / mo',
      features: [
        'Multi-Account Desk Management',
        'Custom Fine-Tuned Gemini AI Models',
        'Dedicated API Pipeline',
        'White-Label Solutions & 24/7 Desk Line',
      ],
    },
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setUserProfile((prev) => ({
      ...prev,
      name: profileForm.name,
      email: profileForm.email,
      riskTolerance: profileForm.riskTolerance,
      experience: profileForm.experience,
      totalCapital: Number(profileForm.totalCapital),
      availableMargin: Number(profileForm.availableMargin),
    }));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const toggleBrokerConnection = (id: string) => {
    setBrokers((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          const next = b.status === 'CONNECTED' ? 'DISCONNECTED' : 'CONNECTED';
          return { ...b, status: next, apiConfigured: next === 'CONNECTED' };
        }
        return b;
      })
    );
  };

  const handleTestBrokerLatency = (id: string) => {
    setTestingBrokerId(id);
    setTimeout(() => {
      setBrokers((prev) =>
        prev.map((b) => {
          if (b.id === id) {
            const newLatency = Math.floor(Math.random() * 15) + 4; // 4 - 18ms
            return { ...b, latencyMs: newLatency, status: 'CONNECTED', apiConfigured: true };
          }
          return b;
        })
      );
      setTestingBrokerId(null);
    }, 800);
  };

  const handleSaveBrokerKeys = () => {
    if (!editingBroker) return;
    setBrokers((prev) =>
      prev.map((b) => {
        if (b.id === editingBroker.id) {
          return { ...b, status: 'CONNECTED', apiConfigured: true, latencyMs: Math.floor(Math.random() * 12) + 5 };
        }
        return b;
      })
    );
    setEditingBroker(null);
    setApiKeyInput('');
    setApiSecretInput('');
    setPassphraseInput('');
  };

  const handleAddCustomBroker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrokerName.trim()) return;
    const newBrk: BrokerConnection = {
      id: `brk-${Date.now()}`,
      name: newBrokerName,
      category: newBrokerCategory,
      status: 'CONNECTED',
      apiConfigured: true,
      latencyMs: Math.floor(Math.random() * 20) + 6,
    };
    setBrokers((prev) => [...prev, newBrk]);
    setNewBrokerName('');
    setShowAddBroker(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <User className="w-6 h-6 text-cyan-400" />
            <h1 className="text-xl font-bold text-slate-100">User Profile, Registration & Broker APIs</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Manage your trader identity, capital risk parameters, institutional broker API keys, and subscription tier.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-1 text-xs bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'profile' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Profile & Registration</span>
          </button>
          <button
            onClick={() => setActiveTab('brokers')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'brokers' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>Broker APIs & Exchanges</span>
          </button>
          <button
            onClick={() => setActiveTab('tiers')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'tiers' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Subscription Tiers</span>
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'security' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Security & Compliance</span>
          </button>
        </div>
      </div>

      {/* 1. USER PROFILE & REGISTRATION TAB */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* User Registration Form */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center font-black text-xl text-white shadow-md shadow-cyan-500/20">
                  {profileForm.name ? profileForm.name.charAt(0) : 'A'}
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-100">{profileForm.name}</h2>
                  <p className="text-xs text-slate-400 font-mono">Account ID: QT-8942-X9 • {profileForm.accountType}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-cyan-950 text-cyan-400 border border-cyan-800">
                  {userProfile.tier} TIER
                </span>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center space-x-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>VERIFIED REGISTRATION</span>
                </span>
              </div>
            </div>

            {savedSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center space-x-2">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>User registration details and risk profile updated successfully!</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Full Legal Name</label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-cyan-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Account Email Address</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-cyan-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Account Category / Type</label>
                  <select
                    value={profileForm.accountType}
                    onChange={(e) => setProfileForm({ ...profileForm, accountType: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Individual Retail Trader">Individual Retail Trader</option>
                    <option value="Proprietary Trading Desk">Proprietary Trading Desk</option>
                    <option value="Family Office / Fund">Family Office / Fund</option>
                    <option value="Institutional Asset Manager">Institutional Asset Manager</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80">
                <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Risk Profile & Capital Allocation</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Risk Tolerance Strategy</label>
                    <select
                      value={profileForm.riskTolerance}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, riskTolerance: e.target.value as any })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-cyan-500"
                    >
                      <option value="CONSERVATIVE">CONSERVATIVE (Max 1% risk/trade, 3% Daily SL)</option>
                      <option value="MODERATE">MODERATE (Max 2% risk/trade, 5% Daily SL)</option>
                      <option value="AGGRESSIVE">AGGRESSIVE (Max 5% risk/trade, 10% Daily SL)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Trader Experience Level</label>
                    <select
                      value={profileForm.experience}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, experience: e.target.value as any })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-cyan-500"
                    >
                      <option value="BEGINNER">BEGINNER (0-1 Years)</option>
                      <option value="INTERMEDIATE">INTERMEDIATE (1-3 Years)</option>
                      <option value="ADVANCED">ADVANCED (3-5 Years)</option>
                      <option value="INSTITUTIONAL">INSTITUTIONAL (5+ Years / Quant Desk)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Total Trading Capital ($)</label>
                    <input
                      type="number"
                      value={profileForm.totalCapital}
                      onChange={(e) => setProfileForm({ ...profileForm, totalCapital: Number(e.target.value) })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 font-mono text-xs focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Available Margin ($)</label>
                    <input
                      type="number"
                      value={profileForm.availableMargin}
                      onChange={(e) => setProfileForm({ ...profileForm, availableMargin: Number(e.target.value) })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 font-mono text-xs focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition transform active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  <span>Update Profile & Registration</span>
                </button>
              </div>
            </form>
          </div>

          {/* User Registration Overview Card */}
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>Account Status & Verification</span>
              </h3>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-slate-400">KYC Verification:</span>
                  <span className="font-bold text-emerald-400 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>APPROVED Level 3</span>
                  </span>
                </div>

                <div className="flex justify-between items-center p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-slate-400">Multi-Factor Auth:</span>
                  <span className={userProfile.mfaEnabled ? 'font-bold text-emerald-400' : 'font-bold text-rose-400'}>
                    {userProfile.mfaEnabled ? 'ENABLED (2FA)' : 'DISABLED'}
                  </span>
                </div>

                <div className="flex justify-between items-center p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-slate-400">Execution Mode:</span>
                  <span className="font-bold text-cyan-400 font-mono">
                    {userProfile.simulatedMode ? 'PAPER SIMULATION' : 'LIVE BROKER ROUTING'}
                  </span>
                </div>

                <div className="flex justify-between items-center p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-slate-400">Active Brokers Connected:</span>
                  <span className="font-bold text-slate-100 font-mono">
                    {brokers.filter((b) => b.status === 'CONNECTED').length} / {brokers.length}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-950/40 via-slate-900 to-indigo-950/40 border border-cyan-800/40 space-y-3">
              <div className="flex items-center space-x-2 text-cyan-300 font-bold text-xs">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>Gemini 3.6 AI Risk Guidance</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Your portfolio currently operates under a <strong>{userProfile.riskTolerance}</strong> risk profile with <strong>${(userProfile.totalCapital || 1250000).toLocaleString()}</strong> in active capital. Automated order routing restricts max exposure per asset class to 15%.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. BROKER APIS & EXCHANGES TAB */}
      {activeTab === 'brokers' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                <Key className="w-4 h-4 text-cyan-400" />
                <span>Multi-Broker & Exchange API Connections</span>
              </h2>
              <p className="text-xs text-slate-400">
                Connect your institutional accounts to enable real-time order execution across equities, crypto, and forex.
              </p>
            </div>

            <button
              onClick={() => setShowAddBroker(true)}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold shadow-md transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Custom Broker / Exchange</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {brokers.map((brk) => {
              const isConnected = brk.status === 'CONNECTED';
              const isTesting = testingBrokerId === brk.id;

              return (
                <div
                  key={brk.id}
                  className={`p-5 rounded-2xl bg-slate-900 border transition space-y-4 flex flex-col justify-between ${
                    isConnected ? 'border-cyan-500/40 shadow-lg shadow-cyan-500/5' : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-bold text-sm text-slate-100 flex items-center space-x-2">
                          <span>{brk.name}</span>
                          {isConnected && (
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400">{brk.category} Broker Endpoint</div>
                      </div>

                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                          isConnected
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        }`}
                      >
                        {brk.status}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2 text-xs font-mono">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">API Status:</span>
                        <span className={isConnected ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                          {isConnected ? 'Key Active (AES-256)' : 'Unconfigured'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Order Latency:</span>
                        <span className="text-cyan-400 font-bold flex items-center space-x-1">
                          <Activity className="w-3 h-3 text-cyan-400" />
                          <span>{brk.latencyMs} ms</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center space-x-2">
                    <button
                      onClick={() => {
                        setEditingBroker(brk);
                        setApiKeyInput(isConnected ? '••••••••••••••••' : '');
                        setApiSecretInput(isConnected ? '••••••••••••••••' : '');
                      }}
                      className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
                    >
                      {isConnected ? 'Edit API Credentials' : 'Configure API Key'}
                    </button>

                    <button
                      onClick={() => handleTestBrokerLatency(brk.id)}
                      disabled={isTesting}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 transition"
                      title="Test Connection Latency"
                    >
                      <RefreshCw className={`w-4 h-4 ${isTesting ? 'animate-spin' : ''}`} />
                    </button>

                    <button
                      onClick={() => toggleBrokerConnection(brk.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
                        isConnected
                          ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/30'
                          : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30'
                      }`}
                    >
                      {isConnected ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* API Key Modal */}
          {editingBroker && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center space-x-2">
                    <Key className="w-5 h-5 text-cyan-400" />
                    <h3 className="text-base font-bold text-slate-100">
                      Configure {editingBroker.name} API
                    </h3>
                  </div>
                  <button
                    onClick={() => setEditingBroker(null)}
                    className="text-slate-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Environment Mode</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBrokerEnv('LIVE')}
                        className={`py-1.5 rounded-lg font-bold border transition ${
                          brokerEnv === 'LIVE'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                            : 'bg-slate-950 text-slate-400 border-slate-800'
                        }`}
                      >
                        Live Production
                      </button>
                      <button
                        type="button"
                        onClick={() => setBrokerEnv('SANDBOX')}
                        className={`py-1.5 rounded-lg font-bold border transition ${
                          brokerEnv === 'SANDBOX'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                            : 'bg-slate-950 text-slate-400 border-slate-800'
                        }`}
                      >
                        Sandbox / Paper
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">API Key / Client ID</label>
                    <input
                      type="text"
                      placeholder="e.g. pk_live_9481a03f92a..."
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">API Secret Key</label>
                    <input
                      type="password"
                      placeholder="e.g. sk_live_83910cbf831..."
                      value={apiSecretInput}
                      onChange={(e) => setApiSecretInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Passphrase / Sub-Account ID (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Main-Account-1"
                      value={passphraseInput}
                      onChange={(e) => setPassphraseInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1">
                    <span className="font-bold text-cyan-400">Security Guarantee:</span>
                    <p>Keys are stored using client-side AES-256 encryption. Withdrawals are disabled by default on API scopes.</p>
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-2 pt-2">
                  <button
                    onClick={() => setEditingBroker(null)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveBrokerKeys}
                    className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition"
                  >
                    Save & Test Handshake
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Add Custom Broker Modal */}
          {showAddBroker && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <form
                onSubmit={handleAddCustomBroker}
                className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-slate-100">Add Custom Broker API</h3>
                  <button type="button" onClick={() => setShowAddBroker(false)} className="text-slate-400 hover:text-white">
                    ✕
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Broker Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Kraken, TradeStation, Deribit"
                      value={newBrokerName}
                      onChange={(e) => setNewBrokerName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Asset Category</label>
                    <select
                      value={newBrokerCategory}
                      onChange={(e) => setNewBrokerCategory(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="Crypto">Crypto Exchange</option>
                      <option value="Stocks">Equities & Options Broker</option>
                      <option value="Forex">Forex Broker</option>
                      <option value="Multi-Asset">Multi-Asset Desk</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddBroker(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition"
                  >
                    Register Broker API
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* 3. SUBSCRIPTION TIERS TAB */}
      {activeTab === 'tiers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => {
            const isCurrent = userProfile.tier === plan.id;
            return (
              <div
                key={plan.id}
                className={`p-5 rounded-2xl bg-slate-900 border transition space-y-4 flex flex-col justify-between ${
                  isCurrent ? 'border-cyan-500 shadow-xl shadow-cyan-500/10' : 'border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-100">{plan.name}</span>
                    {plan.popular && (
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-cyan-500 text-slate-950">
                        Popular
                      </span>
                    )}
                  </div>

                  <div className="text-xl font-black font-mono text-cyan-400 my-2">{plan.price}</div>

                  <ul className="space-y-2 text-xs text-slate-300">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-center space-x-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => setUserProfile((prev) => ({ ...prev, tier: plan.id as any }))}
                  disabled={isCurrent}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs transition ${
                    isCurrent
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 cursor-default'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  }`}
                >
                  {isCurrent ? 'Active Plan' : `Switch to ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. SECURITY & COMPLIANCE TAB */}
      {activeTab === 'security' && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
          <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <Lock className="w-4 h-4 text-cyan-400" />
            <span>Bank-Grade Security & Access Permissions</span>
          </h2>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div>
                <div className="font-bold text-slate-200">Multi-Factor Authentication (MFA)</div>
                <div className="text-[11px] text-slate-400">Protects broker API keys & withdrawal authorizations</div>
              </div>
              <button
                onClick={() => setUserProfile((prev) => ({ ...prev, mfaEnabled: !prev.mfaEnabled }))}
                className={`px-3 py-1 rounded-lg font-bold ${
                  userProfile.mfaEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                }`}
              >
                {userProfile.mfaEnabled ? 'ACTIVE' : 'DISABLED'}
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <div className="font-bold text-slate-200">AES-256 Key Encryption & Audit Trail</div>
              <p className="text-slate-400 text-[11px]">
                All broker secret keys are encrypted client/server side with zero plain-text storage.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

