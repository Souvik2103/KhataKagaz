import { useState } from 'react';
import { supabase, formatINR } from '../lib/supabase';
import { Plus, Trash2, Edit3, Check, X } from 'lucide-react';

export default function PortfolioTab({ data, onRefresh }) {
  const { mutualFunds, assets, banks } = data;
  const [section, setSection] = useState('mf'); // mf | assets | banks
  const [mfFilter, setMfFilter] = useState('all'); // all | equity | debt | hybrid
  const [editingId, setEditingId] = useState(null);
  const [editVal, setEditVal] = useState('');

  // Form states
  const [mfForm, setMfForm] = useState({ fund_name: '', fund_type: 'equity', folio_number: '', invested_amount: '', current_value: '' });
  const [assetForm, setAssetForm] = useState({ category: 'stocks', name: '', invested_amount: '', current_value: '' });
  const [bankForm, setBankForm] = useState({ bank_name: '', account_label: '', balance: '' });

  const addMF = async (e) => {
    e.preventDefault();
    await supabase.from('mutual_funds').insert([{
      ...mfForm,
      invested_amount: Number(mfForm.invested_amount || 0),
      current_value: Number(mfForm.current_value || 0),
    }]);
    setMfForm({ fund_name: '', fund_type: 'equity', folio_number: '', invested_amount: '', current_value: '' });
    onRefresh();
  };

  const addAsset = async (e) => {
    e.preventDefault();
    await supabase.from('assets').insert([{
      ...assetForm,
      invested_amount: Number(assetForm.invested_amount || 0),
      current_value: Number(assetForm.current_value || 0),
    }]);
    setAssetForm({ category: 'stocks', name: '', invested_amount: '', current_value: '' });
    onRefresh();
  };

  const addBank = async (e) => {
    e.preventDefault();
    await supabase.from('bank_accounts').insert([{
      ...bankForm,
      balance: Number(bankForm.balance || 0),
    }]);
    setBankForm({ bank_name: '', account_label: '', balance: '' });
    onRefresh();
  };

  const updateValue = async (table, id, field) => {
    await supabase.from(table).update({ [field]: Number(editVal), updated_at: new Date().toISOString() }).eq('id', id);
    setEditingId(null);
    onRefresh();
  };

  const deleteRow = async (table, id) => {
    await supabase.from(table).delete().eq('id', id);
    onRefresh();
  };

  const totalInvested =
    mutualFunds.reduce((s, m) => s + Number(m.invested_amount || 0), 0) +
    assets.reduce((s, a) => s + Number(a.invested_amount || 0), 0);
  const totalCurrent =
    mutualFunds.reduce((s, m) => s + Number(m.current_value || 0), 0) +
    assets.reduce((s, a) => s + Number(a.current_value || 0), 0);
  const totalGain = totalCurrent - totalInvested;

  const filteredMF = mfFilter === 'all' ? mutualFunds : mutualFunds.filter((m) => m.fund_type === mfFilter);

  return (
    <div className="pb-24">
      <div className="bg-[#0020FF] text-white px-5 pt-6 pb-14">
        <h1 className="text-lg font-bold text-center">Portfolio</h1>
      </div>

      {/* Floating Profit Card matching reference UI */}
      <div className="px-4 -mt-10">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-md border border-slate-100 dark:border-slate-800">
          <p className="text-xs text-slate-400 uppercase font-medium">Overall Profit</p>
          <p className={`text-2xl font-extrabold mt-1 ${totalGain >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {totalGain >= 0 ? '+' : ''}{formatINR(totalGain)}
          </p>
          <div className="grid grid-cols-2 gap-4 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-400">Invested</p>
              <p className="font-bold text-slate-900 dark:text-white">{formatINR(totalInvested)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Current Value</p>
              <p className="font-bold text-slate-900 dark:text-white">{formatINR(totalCurrent)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Section Switcher */}
      <div className="px-4 mt-4 flex gap-2">
        {[
          { id: 'mf', label: 'Mutual Funds' },
          { id: 'assets', label: 'Stocks / Gold / FD' },
          { id: 'banks', label: 'Banks' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSection(t.id)}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              section === t.id
                ? 'bg-[#0020FF] text-white'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="px-4 mt-4 space-y-4">
        {/* MUTUAL FUNDS */}
        {section === 'mf' && (
          <>
            <div className="flex gap-2">
              {['all', 'equity', 'debt', 'hybrid'].map((f) => (
                <button
                  key={f}
                  onClick={() => setMfFilter(f)}
                  className={`px-3 py-1 rounded-full text-xs capitalize cursor-pointer ${
                    mfFilter === f ? 'bg-blue-100 text-[#0020FF] font-semibold' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <form onSubmit={addMF} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Add Mutual Fund</p>
              <input required placeholder="Fund Name (e.g. Nippon India Small Cap)" value={mfForm.fund_name} onChange={(e) => setMfForm({ ...mfForm, fund_name: e.target.value })} className="w-full px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs" />
              <div className="grid grid-cols-2 gap-2">
                <select value={mfForm.fund_type} onChange={(e) => setMfForm({ ...mfForm, fund_type: e.target.value })} className="px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs">
                  <option value="equity">Equity</option>
                  <option value="debt">Debt</option>
                  <option value="hybrid">Hybrid</option>
                </select>
                <input placeholder="Folio No. (optional)" value={mfForm.folio_number} onChange={(e) => setMfForm({ ...mfForm, folio_number: e.target.value })} className="px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs" />
                <input required type="number" placeholder="Invested ₹" value={mfForm.invested_amount} onChange={(e) => setMfForm({ ...mfForm, invested_amount: e.target.value })} className="px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs" />
                <input required type="number" placeholder="Current Value ₹" value={mfForm.current_value} onChange={(e) => setMfForm({ ...mfForm, current_value: e.target.value })} className="px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs" />
              </div>
              <button className="w-full py-2 bg-[#0020FF] text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer">
                <Plus size={14} /> Add Fund
              </button>
            </form>

            {filteredMF.map((m) => (
              <div key={m.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-900/40 text-[#0020FF] dark:text-blue-300">
                      {m.fund_type}
                    </span>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-1">{m.fund_name}</h3>
                    {m.folio_number && <p className="text-[11px] text-slate-400">Folio: {m.folio_number}</p>}
                  </div>
                  <button onClick={() => deleteRow('mutual_funds', m.id)} className="text-slate-300 hover:text-rose-500 cursor-pointer">
                    <Trash2 size={15} />
                  </button>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <span className="text-slate-400 block">Invested</span>
                    <span className="font-semibold dark:text-white">{formatINR(m.invested_amount)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block">Current Value (Editable)</span>
                    {editingId === m.id ? (
                      <div className="flex items-center gap-1 mt-0.5">
                        <input type="number" value={editVal} onChange={(e) => setEditVal(e.target.value)} className="w-24 px-2 py-1 border rounded dark:bg-slate-800 dark:text-white" />
                        <button onClick={() => updateValue('mutual_funds', m.id, 'current_value')} className="text-emerald-600 cursor-pointer"><Check size={16} /></button>
                        <button onClick={() => setEditingId(null)} className="text-slate-400 cursor-pointer"><X size={16} /></button>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setEditingId(m.id); setEditVal(m.current_value); }}
                        className="inline-flex items-center gap-1 font-bold text-[#0020FF] dark:text-blue-400 cursor-pointer"
                      >
                        {formatINR(m.current_value)} <Edit3 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </>
        )}

        {/* ASSETS (STOCKS, ETF, GOLD, FD, INSURANCE) */}
        {section === 'assets' && (
          <>
            <form onSubmit={addAsset} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Add Asset (Stocks, ETF, Gold, FD, Insurance)</p>
              <div className="grid grid-cols-2 gap-2">
                <select value={assetForm.category} onChange={(e) => setAssetForm({ ...assetForm, category: e.target.value })} className="px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs">
                  <option value="stocks">Stocks</option>
                  <option value="etf">ETFs</option>
                  <option value="gold">Gold</option>
                  <option value="fd">FD</option>
                  <option value="insurance">Insurance</option>
                </select>
                <input required placeholder="Name / Platform" value={assetForm.name} onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })} className="px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs" />
                <input required type="number" placeholder="Invested ₹" value={assetForm.invested_amount} onChange={(e) => setAssetForm({ ...assetForm, invested_amount: e.target.value })} className="px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs" />
                <input required type="number" placeholder="Current Value ₹" value={assetForm.current_value} onChange={(e) => setAssetForm({ ...assetForm, current_value: e.target.value })} className="px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs" />
              </div>
              <button className="w-full py-2 bg-[#0020FF] text-white rounded-lg text-xs font-semibold cursor-pointer">+ Add Asset</button>
            </form>

            {assets.map((a) => (
              <div key={a.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#0020FF] dark:text-blue-400">{a.category}</span>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">{a.name}</h3>
                  <p className="text-[11px] text-slate-400">Invested: {formatINR(a.invested_amount)}</p>
                </div>
                <div className="flex items-center gap-3">
                  {editingId === a.id ? (
                    <div className="flex items-center gap-1">
                      <input type="number" value={editVal} onChange={(e) => setEditVal(e.target.value)} className="w-24 px-2 py-1 border rounded text-xs dark:bg-slate-800 dark:text-white" />
                      <button onClick={() => updateValue('assets', a.id, 'current_value')} className="text-emerald-600 cursor-pointer"><Check size={16} /></button>
                    </div>
                  ) : (
                    <button onClick={() => { setEditingId(a.id); setEditVal(a.current_value); }} className="font-bold text-sm text-slate-900 dark:text-white inline-flex items-center gap-1 cursor-pointer">
                      {formatINR(a.current_value)} <Edit3 size={12} className="text-[#0020FF]" />
                    </button>
                  )}
                  <button onClick={() => deleteRow('assets', a.id)} className="text-slate-300 hover:text-rose-500 cursor-pointer"><Trash2 size={15} /></button>
                </div>
              </div>
            ))}
          </>
        )}

        {/* BANK ACCOUNTS */}
        {section === 'banks' && (
          <>
            <form onSubmit={addBank} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Add Bank Account</p>
              <div className="grid grid-cols-2 gap-2">
                <input required placeholder="Bank Name (e.g. SBI, HDFC)" value={bankForm.bank_name} onChange={(e) => setBankForm({ ...bankForm, bank_name: e.target.value })} className="px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs" />
                <input placeholder="Label (Savings / Trading)" value={bankForm.account_label} onChange={(e) => setBankForm({ ...bankForm, account_label: e.target.value })} className="px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs" />
              </div>
              <input required type="number" placeholder="Current Balance ₹" value={bankForm.balance} onChange={(e) => setBankForm({ ...bankForm, balance: e.target.value })} className="w-full px-3 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs" />
              <button className="w-full py-2 bg-[#0020FF] text-white rounded-lg text-xs font-semibold cursor-pointer">+ Add Bank</button>
            </form>

            {banks.map((b) => (
              <div key={b.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">{b.bank_name}</h3>
                  {b.account_label && <p className="text-[11px] text-slate-400">{b.account_label}</p>}
                </div>
                <div className="flex items-center gap-3">
                  {editingId === b.id ? (
                    <div className="flex items-center gap-1">
                      <input type="number" value={editVal} onChange={(e) => setEditVal(e.target.value)} className="w-24 px-2 py-1 border rounded text-xs dark:bg-slate-800 dark:text-white" />
                      <button onClick={() => updateValue('bank_accounts', b.id, 'balance')} className="text-emerald-600 cursor-pointer"><Check size={16} /></button>
                    </div>
                  ) : (
                    <button onClick={() => { setEditingId(b.id); setEditVal(b.balance); }} className="font-bold text-sm text-slate-900 dark:text-white inline-flex items-center gap-1 cursor-pointer">
                      {formatINR(b.balance)} <Edit3 size={12} className="text-[#0020FF]" />
                    </button>
                  )}
                  <button onClick={() => deleteRow('bank_accounts', b.id)} className="text-slate-300 hover:text-rose-500 cursor-pointer"><Trash2 size={15} /></button>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}