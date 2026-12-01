import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { encryptSecret, decryptSecret } from '../lib/crypto';
import { Lock, Unlock, Eye, EyeOff, Copy, Trash2, ShieldAlert } from 'lucide-react';

export default function VaultTab({ items, onRefresh }) {
  const [pin, setPin] = useState('');
  const [unlockedPin, setUnlockedPin] = useState(null);
  const [revealed, setRevealed] = useState({});
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({ category: 'bank', platform_name: '', username_or_id: '', password: '' });

  const unlockVault = (e) => {
    e.preventDefault();
    if (pin.length < 4) return;
    setUnlockedPin(pin);
    setPin('');
  };

  const addSecret = async (e) => {
    e.preventDefault();
    const { encrypted_password, iv } = await encryptSecret(form.password, unlockedPin);
    await supabase.from('vault_items').insert([{
      category: form.category,
      platform_name: form.platform_name,
      username_or_id: form.username_or_id,
      encrypted_password,
      iv,
    }]);
    setForm({ category: 'bank', platform_name: '', username_or_id: '', password: '' });
    onRefresh();
  };

  const toggleReveal = async (item) => {
    if (revealed[item.id]) {
      setRevealed((r) => ({ ...r, [item.id]: null }));
      return;
    }
    try {
      const plain = await decryptSecret(item.encrypted_password, item.iv, unlockedPin);
      setRevealed((r) => ({ ...r, [item.id]: plain }));
    } catch {
      setRevealed((r) => ({ ...r, [item.id]: '⚠️ Wrong Master PIN for this entry' }));
    }
  };

  const deleteSecret = async (id) => {
    await supabase.from('vault_items').delete().eq('id', id);
    onRefresh();
  };

  if (!unlockedPin) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-6">
        <form onSubmit={unlockVault} className="w-full max-w-xs bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-md border border-slate-100 dark:border-slate-800 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#0020FF]/10 text-[#0020FF] mx-auto flex items-center justify-center">
            <Lock size={24} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">Password Vault Locked</h2>
            <p className="text-xs text-slate-500 mt-1">
              Enter your Master PIN/Passphrase to encrypt & decrypt Bank, Email, and Trading credentials locally.
            </p>
          </div>
          <input
            type="password"
            required
            minLength={4}
            placeholder="Master PIN / Passphrase"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-center text-sm"
          />
          <button className="w-full py-3 rounded-xl bg-[#0020FF] text-white font-semibold text-sm cursor-pointer">
            Unlock Vault
          </button>
          <p className="text-[11px] text-amber-600 flex items-center justify-center gap-1">
            <ShieldAlert size={13} /> Remember this PIN—it is never stored on the server.
          </p>
        </form>
      </div>
    );
  }

  const visibleItems = filter === 'all' ? items : items.filter((i) => i.category === filter);

  return (
    <div className="pb-24">
      <div className="bg-[#0020FF] text-white px-5 py-5 flex justify-between items-center">
        <div>
          <h1 className="font-bold text-lg">Secure Vault</h1>
          <p className="text-[11px] opacity-80">AES-GCM 256-bit client-side encryption</p>
        </div>
        <button
          onClick={() => { setUnlockedPin(null); setRevealed({}); }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/15 text-xs font-semibold cursor-pointer"
        >
          <Unlock size={14} /> Lock
        </button>
      </div>

      <div className="p-4 space-y-4">
        <form onSubmit={addSecret} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
          <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Save Credential</p>
          <div className="grid grid-cols-2 gap-2">
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs">
              <option value="bank">Bank</option>
              <option value="email">Email</option>
              <option value="trading">Trading Platform</option>
            </select>
            <input required placeholder="Platform (e.g. Zerodha, SBI)" value={form.platform_name} onChange={(e) => setForm({ ...form, platform_name: e.target.value })} className="px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs" />
          </div>
          <input required placeholder="User ID / Email / Customer ID" value={form.username_or_id} onChange={(e) => setForm({ ...form, username_or_id: e.target.value })} className="w-full px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs" />
          <input required type="password" placeholder="Password / MPIN" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs" />
          <button className="w-full py-2 bg-[#0020FF] text-white rounded-lg text-xs font-semibold cursor-pointer">
            Encrypt & Save
          </button>
        </form>

        <div className="flex gap-2">
          {['all', 'bank', 'email', 'trading'].map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`px-3 py-1 rounded-full text-xs capitalize cursor-pointer ${
                filter === c ? 'bg-blue-100 text-[#0020FF] font-semibold' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {visibleItems.map((item) => (
          <div key={item.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#0020FF] dark:text-blue-400">{item.category}</span>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{item.platform_name}</h3>
                <p className="text-xs text-slate-500">{item.username_or_id}</p>
              </div>
              <button onClick={() => deleteSecret(item.id)} className="text-slate-300 hover:text-rose-500 cursor-pointer">
                <Trash2 size={15} />
              </button>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
                {revealed[item.id] ? revealed[item.id] : '••••••••••••'}
              </span>
              <div className="flex gap-3">
                {revealed[item.id] && (
                  <button onClick={() => navigator.clipboard.writeText(revealed[item.id])} className="text-slate-500 hover:text-[#0020FF] cursor-pointer">
                    <Copy size={15} />
                  </button>
                )}
                <button onClick={() => toggleReveal(item)} className="text-[#0020FF] cursor-pointer">
                  {revealed[item.id] ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}