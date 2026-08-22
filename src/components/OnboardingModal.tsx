import React, { useState, useEffect } from 'react';
import { ShieldCheck, UserCheck, CheckCircle2, Sliders, ArrowRight, X, Sparkles } from 'lucide-react';
import { UserProfile } from '../types/trading';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  setUserProfile,
}) => {
  const [step, setStep] = useState(1);
  const [risk, setRisk] = useState<UserProfile['riskTolerance']>(userProfile.riskTolerance || 'MODERATE');
  const [exp, setExp] = useState<UserProfile['experience']>(userProfile.experience || 'INSTITUTIONAL');
  const [tier, setTier] = useState<UserProfile['tier']>(userProfile.tier || 'INSTITUTIONAL');
  const [capital, setCapital] = useState<number>(userProfile.totalCapital || 1250000);
  const [objective, setObjective] = useState('Aggressive AI Growth & Automated Arbitrage');

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setRisk(userProfile.riskTolerance || 'MODERATE');
      setExp(userProfile.experience || 'INSTITUTIONAL');
      setTier(userProfile.tier || 'INSTITUTIONAL');
      setCapital(userProfile.totalCapital || 1250000);
    }
  }, [isOpen, userProfile]);

  if (!isOpen) return null;

  const handleSave = () => {
    setUserProfile((prev) => ({
      ...prev,
      riskTolerance: risk,
      experience: exp,
      tier: tier,
      totalCapital: capital,
      availableMargin: Math.round(capital * 0.7),
      onboarded: true,
    }));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">AI Risk Profiling & Onboarding Setup</h2>
              <p className="text-xs text-slate-400">Step {step} of 3 • Customizing Quantum AI Trade Execution</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Content */}
        <div className="p-6 space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider">
                1. Risk Tolerance & Capital Setup
              </h3>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Total Allocated Trading Capital ($ USD)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 font-bold">$</span>
                  <input
                    type="number"
                    value={capital}
                    onChange={(e) => setCapital(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2 pl-8 pr-4 text-slate-100 font-mono focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Select Risk Classification</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'CONSERVATIVE', title: 'Conservative', desc: 'Max 1% risk/trade, 3% max drawdown limit.' },
                    { id: 'MODERATE', title: 'Moderate', desc: 'Max 2% risk/trade, 6% drawdown threshold.' },
                    { id: 'AGGRESSIVE', title: 'Aggressive', desc: 'Max 5% risk/trade, high frequency scalping.' },
                  ].map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setRisk(r.id as any)}
                      className={`p-3 rounded-xl text-left border transition ${
                        risk === r.id
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-md shadow-cyan-500/10'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="font-bold text-xs text-slate-200">{r.title}</div>
                      <div className="text-[10px] mt-1 text-slate-400 leading-tight">{r.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider">
                2. Experience & Investment Objectives
              </h3>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Trader Experience Level</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'BEGINNER', label: 'Beginner Trader', info: 'Prefers paper trading & automated guidance' },
                    { id: 'INTERMEDIATE', label: 'Intermediate', info: 'Uses technicals & swing signals' },
                    { id: 'ADVANCED', label: 'Advanced Quant', info: 'Custom algorithms & leverage management' },
                    { id: 'INSTITUTIONAL', label: 'Institutional / Desk', info: 'Multi-broker API & sub-millisecond route' },
                  ].map((e) => (
                    <button
                      key={e.id}
                      onClick={() => setExp(e.id as any)}
                      className={`p-3 rounded-xl text-left border transition ${
                        exp === e.id
                          ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="font-bold text-xs text-slate-200">{e.label}</div>
                      <div className="text-[10px] text-slate-400 mt-1">{e.info}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Primary Objective</label>
                <select
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                >
                  <option>Aggressive AI Growth & Automated Arbitrage</option>
                  <option>Capital Preservation & Yield Optimization</option>
                  <option>Multi-Asset Trend Following & Swing Trading</option>
                  <option>High-Frequency Scalping & ICT Order Blocks</option>
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider">
                3. Quantum AI Personalized Recommendation
              </h3>

              <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs space-y-3">
                <div className="flex items-center space-x-2 text-cyan-300 font-bold">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>AI Engine Allocation Strategy Prepared</span>
                </div>
                <p className="text-slate-300 text-xs leading-relaxed">
                  Based on your <span className="text-cyan-400 font-semibold">{risk}</span> risk profile and capital allocation of{' '}
                  <span className="font-mono text-emerald-400 font-bold">${capital.toLocaleString()}</span>, QuantumTrade AI recommends:
                </p>
                <ul className="space-y-2 text-slate-300 list-disc list-inside">
                  <li>Deploy <span className="text-cyan-300 font-semibold">Quantum Alpha Bot</span> for 60% of capital ($
                  {Math.round(capital * 0.6).toLocaleString()})</li>
                  <li>Enable <span className="text-cyan-300 font-semibold">ICT Order Block Signals</span> with 1:3.5 Minimum Risk-Reward</li>
                  <li>Automatic circuit breaker at <span className="text-rose-400 font-semibold">4.0% daily maximum drawdown</span></li>
                </ul>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/50 text-xs text-emerald-300">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span>Multi-Factor Security & Anti-Fraud Protection Enabled</span>
                </div>
                <span className="font-bold">ACTIVE</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer buttons */}
        <div className="flex items-center justify-between p-4 bg-slate-950 border-t border-slate-800">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition"
            >
              Back
            </button>
          ) : (
            <div></div>
          )}

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="flex items-center space-x-2 px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-bold text-white shadow-md shadow-cyan-500/20 transition"
            >
              <span>Next Step</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSave}
              className="flex items-center space-x-2 px-6 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-xs font-bold text-white shadow-md shadow-emerald-500/20 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm & Launch AI Engine</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
