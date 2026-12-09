import ProfileModal from './ProfileModal';
import { useState } from 'react';
import { supabase, formatINR } from '../lib/supabase';
import {
  TrendingUp,
  Landmark,
  Coins,
  Shield,
  PieChart,
  Layers,
  Plus,
  Trash2,
  Settings,
} from 'lucide-react';

export default function HomeTab({ data, onNavigate, onRefresh, userEmail }) {
  const { mutualFunds, assets, banks, goals } = data;
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalForm, setGoalForm] = useState({
    title: '',
    icon: '🎯',
    target_amount: '',
    current_saved: '',
  });
  const [showProfile, setShowProfile] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState('');

  const sumByCat = (cat) =>
    assets
      .filter((a) => a.category === cat)
      .reduce((s, a) => s + Number(a.current_value || 0), 0);

  const mfTotal = mutualFunds.reduce((s, m) => s + Number(m.current_value || 0), 0);
  const mfInvested = mutualFunds.reduce((s, m) => s + Number(m.invested_amount || 0), 0);
  const assetTotal = assets.reduce((s, a) => s + Number(a.current_value || 0), 0);
  const assetInvested = assets.reduce((s, a) => s + Number(a.invested_amount || 0), 0);
  const bankTotal = banks.reduce((s, b) => s + Number(b.balance || 0), 0);

  const totalCapital = mfTotal + assetTotal + bankTotal;
  const totalProfit = mfTotal + assetTotal - (mfInvested + assetInvested);
  const profitPct =
    mfInvested + assetInvested > 0
      ? ((totalProfit / (mfInvested + assetInvested)) * 100).toFixed(2)
      : '0.00';

  const buckets = [
    { label: 'Mutual Funds', value: mfTotal, icon: PieChart },
    { label: 'Stocks', value: sumByCat('stocks'), icon: TrendingUp },
    { label: 'ETFs', value: sumByCat('etf'), icon: Layers },
    { label: 'Gold', value: sumByCat('gold'), icon: Coins },
    { label: 'Bank Total', value: bankTotal, icon: Landmark },
    { label: 'FD & Ins.', value: sumByCat('fd') + sumByCat('insurance'), icon: Shield },
  ];

  const formatCompact = (val) => {
    const n = Number(val || 0);
    if (n >= 100000) return `${(n / 100000).toFixed(1)}L`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
    return `${n.toFixed(0)}`;
  };

  const addGoal = async (e) => {
    e.preventDefault();
    await supabase.from('goals').insert([
      {
        title: goalForm.title,
        icon: goalForm.icon || '🎯',
        target_amount: Number(goalForm.target_amount),
        current_saved: Number(goalForm.current_saved || 0),
      },
    ]);
    setGoalForm({ title: '', icon: '🎯', target_amount: '', current_saved: '' });
    setShowGoalForm(false);
    onRefresh();
  };

  const deleteGoal = async (id) => {
    await supabase.from('goals').delete().eq('id', id);
    onRefresh();
  };

  return (
    <div className="px-4 pt-2 pb-24 space-y-6 text-slate-100">
      {/* Fold-style Top Header */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Home</h1>
          <p className="text-[11px] text-slate-400 mt-0.5">
            As on{' '}
            {new Date().toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        </div>
      <button
        onClick={() => setShowProfile(true)}
        className="w-9 h-9 rounded-full bg-[#0e1e2e] border border-[#1a3147] overflow-hidden flex items-center justify-center font-bold text-xs uppercase text-emerald-400 cursor-pointer"
>
         {profilePhoto ? (
             <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
  ) : (
    userEmail?.slice(0, 2) || 'SD'
  )}
</button>  
      </div>

      {/* Fold-style Total Balance Card */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-slate-700/80 text-[10px] flex items-center justify-center text-white">
              ₹
            </span>
            Total Balance
          </span>
          <button
            onClick={() => onNavigate('portfolio')}
            className="text-slate-400 hover:text-white cursor-pointer"
            title="Edit Portfolio"
          >
            <Settings size={15} />
          </button>
        </div>

        <div className="rounded-2xl bg-[#0e1e2e] border border-[#1a3147] p-5 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-3xl font-bold tracking-tight text-white">
                {formatINR(totalCapital)}
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs bg-[#0b1926] border border-[#1a3147] px-2.5 py-1 rounded-full">
                <span className="text-slate-400">P&amp;L:</span>
                <span
                  className={
                    totalProfit >= 0
                      ? 'text-emerald-400 font-semibold'
                      : 'text-rose-400 font-semibold'
                  }
                >
                  {totalProfit >= 0 ? '+' : ''}
                  {formatINR(totalProfit)} ({profitPct}%)
                </span>
              </div>
            </div>

            {/* Green Sparkline Curve */}
            <svg viewBox="0 0 100 40" className="w-24 h-11 shrink-0 overflow-visible">
              <defs>
                <linearGradient id="foldSpark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M 2 34 C 18 20, 32 32, 52 24 C 70 16, 82 6, 98 6 L 98 40 L 2 40 Z"
                fill="url(#foldSpark)"
              />
              <path
                d="M 2 34 C 18 20, 32 32, 52 24 C 70 16, 82 6, 98 6"
                fill="none"
                stroke="#4ade80"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="h-px bg-[#1a3147] my-4" />

          {/* Compact Category Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 bg-[#0b1926] border border-[#1a3147] px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              MF {formatCompact(mfTotal)}
            </span>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 bg-[#0b1926] border border-[#1a3147] px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-sky-500" />
              Bank {formatCompact(bankTotal)}
            </span>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 bg-[#0b1926] border border-[#1a3147] px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Assets {formatCompact(assetTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Fold-style Bank Accounts Section */}
      {banks.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
              <Landmark size={13} /> Bank Accounts
            </span>
            <button
              onClick={() => onNavigate('portfolio')}
              className="text-xs text-sky-400 hover:text-sky-300 cursor-pointer"
            >
              Manage
            </button>
          </div>

          <div className="space-y-3">
            {banks.map((bank) => {
              const bankLabel = bank.name || bank.bank_name || 'Bank Account';
              return (
                <div
                  key={bank.id}
                  className="rounded-2xl bg-[#0e1e2e] border border-[#1a3147] p-5 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400 font-bold text-sm">
                      {bankLabel.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold tracking-wide text-white uppercase">
                        {bankLabel}
                      </p>
                      <p className="text-[11px] text-slate-400">Linked Account</p>
                    </div>
                  </div>

                  <div className="h-px bg-[#1a3147]" />

                  <div>
                    <p className="text-xs text-slate-400">Current Balance</p>
                    <p className="text-2xl font-bold text-white mt-0.5">
                      {formatINR(bank.balance || 0)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Capital Breakdown Grid (Fold Dark Navy) */}
      <div className="space-y-2.5">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-xs font-medium text-slate-400">Capital Breakdown</h2>
          <button
            onClick={() => onNavigate('portfolio')}
            className="text-xs font-semibold text-emerald-400 cursor-pointer"
          >
            Edit All →
          </button>
        </div>

        <div className="rounded-2xl bg-[#0e1e2e] border border-[#1a3147] p-4">
          <div className="grid grid-cols-3 gap-2.5">
            {buckets.map(({ label, value, icon: Icon }) => (
              <button
                key={label}
                onClick={() => onNavigate('portfolio')}
                className="flex flex-col items-center p-3 rounded-xl bg-[#0b1926] border border-[#1a3147]/80 hover:border-sky-500/50 transition cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-sky-500/15 text-sky-400 flex items-center justify-center mb-1.5">
                  <Icon size={16} />
                </div>
                <span className="text-[11px] text-slate-400 text-center">{label}</span>
                <span className="text-xs font-bold text-white mt-0.5">
                  {formatINR(value)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Goal Planning Section (Fold Dark Navy) */}
      <div className="space-y-2.5">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-xs font-medium text-slate-400">Goal Planning</h2>
          <button
            onClick={() => setShowGoalForm(!showGoalForm)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 cursor-pointer"
          >
            <Plus size={14} /> Add Goal
          </button>
        </div>

        <div className="rounded-2xl bg-[#0e1e2e] border border-[#1a3147] p-4">
          {showGoalForm && (
            <form
              onSubmit={addGoal}
              className="mb-4 p-3 rounded-xl bg-[#0b1926] border border-[#1a3147] space-y-2"
            >
              <div className="flex gap-2">
                <input
                  placeholder="Icon (🎯)"
                  value={goalForm.icon}
                  onChange={(e) => setGoalForm({ ...goalForm, icon: e.target.value })}
                  className="w-16 px-2 py-2 rounded-lg border border-[#1a3147] bg-[#08141e] text-white text-center text-sm"
                />
                <input
                  required
                  placeholder="Goal title (e.g. House, Car)"
                  value={goalForm.title}
                  onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-lg border border-[#1a3147] bg-[#08141e] text-white text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  type="number"
                  placeholder="Target ₹"
                  value={goalForm.target_amount}
                  onChange={(e) =>
                    setGoalForm({ ...goalForm, target_amount: e.target.value })
                  }
                  className="px-3 py-2 rounded-lg border border-[#1a3147] bg-[#08141e] text-white text-sm"
                />
                <input
                  type="number"
                  placeholder="Saved ₹"
                  value={goalForm.current_saved}
                  onChange={(e) =>
                    setGoalForm({ ...goalForm, current_saved: e.target.value })
                  }
                  className="px-3 py-2 rounded-lg border border-[#1a3147] bg-[#08141e] text-white text-sm"
                />
              </div>
              <button className="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-bold cursor-pointer">
                Save Goal
              </button>
            </form>
          )}

          {goals.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">
              No goals yet. Tap &quot;Add Goal&quot; to set a target.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2.5">
              {goals.map((g) => (
                <div
                  key={g.id}
                  className="relative flex flex-col items-center p-3 rounded-xl bg-[#0b1926] border border-[#1a3147]"
                >
                  <button
                    onClick={() => deleteGoal(g.id)}
                    className="absolute top-1.5 right-1.5 text-slate-500 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                  <span className="text-2xl">{g.icon}</span>
                  <span className="text-xs text-slate-300 mt-1 text-center truncate w-full">
                    {g.title}
                  </span>
                  <span className="text-xs font-bold text-white mt-0.5">
                    {formatINR(g.target_amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        userEmail={userEmail}
        onProfileUpdated={({ avatarUrl }) => setProfilePhoto(avatarUrl)}
      />
    </div>
  );
}