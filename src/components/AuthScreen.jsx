import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { ShieldCheck } from 'lucide-react';

export default function AuthScreen() {
  const [mode, setMode] = useState('login'); // login | signup | reset
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMsg('Account created! Check your email if confirmation is enabled, or sign in.');
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        setMsg('Password reset link sent to your email.');
      }
    } catch (err) {
      setMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0020FF] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-7 shadow-2xl">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#0020FF]/10 text-[#0020FF] flex items-center justify-center mb-3">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">KhataKagaz</h1>
          <p className="text-xs text-slate-500 mt-1">Capital Management & Secure Vault</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            placeholder="Email ID"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0020FF]"
          />

          {mode !== 'reset' && (
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0020FF]"
            />
          )}

          {msg && <p className="text-xs text-center text-blue-600 dark:text-blue-400">{msg}</p>}

          <button
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#0020FF] hover:bg-blue-700 text-white font-semibold text-sm transition cursor-pointer"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-5 flex justify-between text-xs text-slate-500">
          {mode !== 'reset' ? (
            <button onClick={() => setMode('reset')} className="hover:text-[#0020FF] cursor-pointer">
              Forgot Password?
            </button>
          ) : (
            <button onClick={() => setMode('login')} className="hover:text-[#0020FF] cursor-pointer">
              Back to Login
            </button>
          )}
          <button
            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
            className="font-semibold text-[#0020FF] cursor-pointer"
          >
            {mode === 'login' ? 'New user? Sign Up' : 'Have an account? Login'}
          </button>
        </div>
      </div>
    </div>
  );
}