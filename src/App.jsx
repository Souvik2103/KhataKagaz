import { useEffect, useState, useCallback } from 'react';
import { supabase } from './lib/supabase';
import AuthScreen from './components/AuthScreen';
import HomeTab from './components/HomeTab';
import PortfolioTab from './components/PortfolioTab';
import VaultTab from './components/VaultTab';
import AccountTab from './components/AccountTab';
import { Home, TrendingUp, Lock, User } from 'lucide-react';

export default function App() {
  const [session, setSession] = useState(null);
  const [tab, setTab] = useState('home');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('kk_dark') === 'true');
  const [data, setData] = useState({ mutualFunds: [], assets: [], banks: [], goals: [], vault: [] });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('kk_dark', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  const fetchAll = useCallback(async () => {
    if (!session) return;
    const [mf, as, bk, gl, vt] = await Promise.all([
      supabase.from('mutual_funds').select('*').order('updated_at', { ascending: false }),
      supabase.from('assets').select('*').order('updated_at', { ascending: false }),
      supabase.from('bank_accounts').select('*').order('updated_at', { ascending: false }),
      supabase.from('goals').select('*').order('updated_at', { ascending: false }),
      supabase.from('vault_items').select('*').order('updated_at', { ascending: false }),
    ]);
    setData({
      mutualFunds: mf.data || [],
      assets: as.data || [],
      banks: bk.data || [],
      goals: gl.data || [],
      vault: vt.data || [],
    });
  }, [session]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  if (!session) return <AuthScreen />;

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'portfolio', label: 'Portfolio', icon: TrendingUp },
    { id: 'vault', label: 'Vault', icon: Lock },
    { id: 'account', label: 'Account', icon: User },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-slate-50 dark:bg-slate-950 relative shadow-xl">
        {tab === 'home' && <HomeTab data={data} onNavigate={setTab} onRefresh={fetchAll} userEmail={session.user.email} />}
        {tab === 'portfolio' && <PortfolioTab data={data} onRefresh={fetchAll} />}
        {tab === 'vault' && <VaultTab items={data.vault} onRefresh={fetchAll} />}
        {tab === 'account' && <AccountTab user={session.user} data={data} darkMode={darkMode} setDarkMode={setDarkMode} />}

        {/* Bottom Navigation Bar matching reference UI */}
        <nav className="fixed bottom-0 w-full max-w-md bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-2 py-2 flex justify-around">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex flex-col items-center px-3 py-1 rounded-xl transition cursor-pointer ${
                  active ? 'text-[#0020FF] dark:text-blue-400 font-semibold' : 'text-slate-400'
                }`}
              >
                <Icon size={20} />
                <span className="text-[11px] mt-0.5">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}