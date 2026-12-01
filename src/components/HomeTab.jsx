import { useState } from 'react';
import { supabase, formatINR } from '../lib/supabase';
import { TrendingUp, Landmark, Coins, Shield, PieChart, Layers, Plus, Trash2 } from 'lucide-react';

export default function HomeTab({ data, onNavigate, onRefresh, userEmail }) {
  const { mutualFunds, assets, banks, goals } = data;
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalForm, setGoalForm] = useState({ title: '', icon: '🎯', target_amount: '', current_saved: '' });

  const sumByCat = (cat) =>
    assets.filter((a) => a.category === cat).reduce((s, a) => s + Number(a.current_value || 0), 0);

  const mfTotal = mutualFunds.reduce((s, m) => s + Number(m.current_value || 0), 0);
  const mfInvested = mutualFunds.reduce((s, m) => s + Number(m.invested_amount || 0), 0);
  const assetTotal = assets.reduce((s, a) => s + Number(a.current_value || 0), 0);
  const assetInvested = assets.reduce((s, a) => s + Number(a.invested_amount || 0), 0);
  const bankTotal = banks.reduce((s, b) => s + Number(b.balance || 0), 0);

  const totalCapital = mfTotal + assetTotal + bankTotal;
  const totalProfit = (mfTotal + assetTotal) - (mfInvested + assetInvested);
  const profitPct = (mfInvested + assetInvested) > 0 ? ((totalProfit / (mfInvested + assetInvested)) * 100).toFixed(2) : '0.00';

  const buckets = [
    { label: 'Mutual Funds', value: mfTotal, icon: PieChart },
    { label: 'Stocks', value: sumByCat('stocks'), icon: TrendingUp },
    { label: 'ETFs', value: sumByCat('etf'), icon: Layers },
    { label: 'Gold', value: sumByCat('gold'), icon: Coins },
    { label: 'Bank Total', value: bankTotal, icon: Landmark },
    { label: 'FD & Ins.', value: sumByCat('fd') + sumByCat('insurance'), icon: Shield },
  ];

  const addGoal = async (e) => {
    e.preventDefault();
    await supabase.from('goals').insert([{
      title: goalForm.title,
      icon: goalForm.icon || '🎯',
      target_amount: Number(goalForm.target_amount),
      current_saved: Number(goalForm.current_saved || 0),
    }]);
    setGoalForm({ title: '', icon: '🎯', target_amount: '', current_saved: '' });
    setShowGoalForm(false);
    onRefresh();
  };

  const deleteGoal = async (id) => {
    await supabase.from('goals').delete().eq('id', id);
    onRefresh();
  };

  return (
    <div className="pb-24">
      {/* Royal Blue Header matching reference UI */}
      <div className="bg-[#0020FF] text-white px-5 pt-6 pb-8 rounded-b-3xl shadow-md">
        <div className="flex items-center justify-between mb-5">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm uppercase">
            {userEmail?.slice(0, 2) || 'SD'}
          </div>
          <span className="text-xs opacity-80">
            As on {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
          </span>
        </div>

        <p className="text-xs tracking-wider uppercase opacity-80 font-medium">Total Capital Summary</p>
        <h1 className="text-3xl font-extrabold mt-1 tracking-tight">{formatINR(totalCapital)}</h1>
        <div className="mt-2 inline-flex items-center gap-2 text-xs bg-white/15 px-3 py-1 rounded-full">
          <span>Overall P&L:</span>
          <span className={totalProfit >= 0 ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
            {totalProfit >= 0 ? '+' : ''}{formatINR(totalProfit)} ({profitPct}%)
          </span>
        </div>
      </div>

      {/* Capital Buckets Grid */}
      <div className="px-4 -mt-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-bold text-slate-800 dark:text-white text-sm">Capital Breakdown</h2>
            <button onClick={() => onNavigate('portfolio')} className="text-xs font-semibold text-[#0020FF] cursor-pointer">
              Edit All →
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {buckets.map(({ label, value, icon: Icon }) => (
              <button
                key={label}
                onClick={() => onNavigate('portfolio')}
                className="flex flex-col items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-blue-50 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full bg-[#0020FF]/10 text-[#0020FF] dark:text-blue-400 flex items-center justify-center mb-1.5">
                  <Icon size={18} />
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 text-center">{label}</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{formatINR(value)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Goal Planning Section */}
      <div className="px-4 mt-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-bold text-slate-800 dark:text-white text-sm">Goal Planning</h2>
            <button
              onClick={() => setShowGoalForm(!showGoalForm)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0020FF] cursor-pointer"
            >
              <Plus size={14} /> Add Goal
            </button>
          </div>

          {showGoalForm && (
            <form onSubmit={addGoal} className="mb-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-2">
              <div className="flex gap-2">
                <input
                  placeholder="Icon (🏠)"
                  value={goalForm.icon}
                  onChange={(e) => setGoalForm({ ...goalForm, icon: e.target.value })}
                  className="w-16 px-2 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-900 text-center text-sm"
                />
                <input
                  required
                  placeholder="Goal title (e.g. House, Car)"
                  value={goalForm.title}
                  onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-900 text-sm dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  type="number"
                  placeholder="Target ₹"
                  value={goalForm.target_amount}
                  onChange={(e) => setGoalForm({ ...goalForm, target_amount: e.target.value })}
                  className="px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-900 text-sm dark:text-white"
                />
                <input
                  type="number"
                  placeholder="Saved ₹"
                  value={goalForm.current_saved}
                  onChange={(e) => setGoalForm({ ...goalForm, current_saved: e.target.value })}
                  className="px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-900 text-sm dark:text-white"
                />
              </div>
              <button className="w-full py-2 rounded-lg bg-[#0020FF] text-white text-xs font-semibold cursor-pointer">
                Save Goal
              </button>
            </form>
          )}

          {goals.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">No goals yet. Tap "Add Goal" to set a target.</p>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {goals.map((g) => (
                <div key={g.id} className="relative flex flex-col items-center p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => deleteGoal(g.id)}
                    className="absolute top-1.5 right-1.5 text-slate-300 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                  <span className="text-2xl">{g.icon}</span>
                  <span className="text-xs text-slate-600 dark:text-slate-300 mt-1 text-center truncate w-full">{g.title}</span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{formatINR(g.target_amount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}