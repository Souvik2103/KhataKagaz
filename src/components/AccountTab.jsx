import { supabase } from '../lib/supabase';
import { exportToExcel, exportSummaryCSV } from '../lib/exportData';
import { Moon, Sun, FileSpreadsheet, FileText, LogOut, User } from 'lucide-react';

export default function AccountTab({ user, data, darkMode, setDarkMode }) {
  return (
    <div className="pb-24">
      <div className="bg-[#0020FF] text-white px-5 py-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
            <User size={24} />
          </div>
          <div>
            <h1 className="font-bold text-base">Account & Settings</h1>
            <p className="text-xs opacity-80">{user?.email}</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {/* Dark Mode Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="w-full bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-between items-center cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-semibold text-slate-800 dark:text-white">
            {darkMode ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-[#0020FF]" />}
            {darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          </span>
          <span className="text-xs text-slate-400">{darkMode ? 'ON' : 'OFF'}</span>
        </button>

        {/* Data Backup Section */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2.5">
          <p className="text-xs font-bold uppercase text-slate-400">Offline Data Backup</p>
          <button
            onClick={() => exportToExcel(data)}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet size={16} /> Download Full Excel Workbook (.xlsx)
          </button>
          <button
            onClick={() => exportSummaryCSV(data)}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <FileText size={16} /> Download Summary CSV (.csv)
          </button>
          <p className="text-[11px] text-slate-400 text-center">
            Vault passwords are excluded from exports for security.
          </p>
        </div>

        {/* Logout */}
        <button
          onClick={() => supabase.auth.signOut()}
          className="w-full py-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </div>
  );
}