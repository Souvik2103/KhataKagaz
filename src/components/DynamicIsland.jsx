import { useState } from 'react';
import { ShieldCheck, Lock, Sparkles } from 'lucide-react';

export default function DynamicIsland({ totalCapital = 0, activeTab = 'home', onSync }) {
  const [expanded, setExpanded] = useState(false);

  const formatINR = (val) =>
    '₹' + Number(val || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });

  return (
    <div className="sticky top-0 z-50 flex justify-center pt-3 pb-2 bg-[#08141e]/90 backdrop-blur-md">
      <button
        type="button"
        onClick={() => {
  setExpanded(!expanded);
  if (!expanded && onSync) onSync();
}}
        className={`island-transition bg-black border border-slate-800/90 shadow-lg shadow-black/60 flex items-center justify-between text-white overflow-hidden ${
          expanded
            ? 'w-[90%] max-w-[360px] h-16 rounded-[28px] px-5'
            : 'w-[140px] h-[30px] rounded-full px-3'
        }`}
      >
        {!expanded ? (
          /* Compact iPhone Island state */
          <div className="w-full flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-semibold tracking-wide text-slate-300">
                KhataKagaz
              </span>
            </span>
            {/* Camera lens dot look */}
            <span className="w-3 h-3 rounded-full bg-[#0d1620] border border-slate-700/70" />
          </div>
        ) : (
          /* Expanded live status pill */
          <div className="w-full flex items-center justify-between text-left">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                {activeTab === 'vault' ? <Lock size={16} /> : <ShieldCheck size={16} />}
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-400">
                  {activeTab === 'vault' ? 'Vault Protected' : 'Live Net Worth'}
                </p>
                <p className="text-sm font-bold text-white leading-tight">
                  {activeTab === 'vault' ? 'AES-256 Encrypted' : formatINR(totalCapital)}
                </p>
              </div>
            </div>
            <span className="flex items-center gap-1 text-[10px] font-medium px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400">
              <Sparkles size={11} /> Synced
            </span>
          </div>
        )}
      </button>
    </div>
  );
}