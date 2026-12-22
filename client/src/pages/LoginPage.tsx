import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from || '/home';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(identifier, password, rememberMe);
      if (!user.profileCompleted) {
        navigate('/onboarding', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      const msg = extractErrorMessage(err);
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F6F7FC] dark:bg-[#06080F] dark:aurora-bg">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-white font-black shadow-lg">
              N
            </div>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Log in with your @nith.ac.in email or username
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 dark:text-rose-300 text-xs p-3">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-slate-300">
              Email or Username
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="quantumfox or you@nith.ac.in"
              className="input-field"
              required
              autoFocus
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs text-brand-500 hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="input-field"
              required
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded accent-brand-500"
            />
            Keep me signed in
          </label>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            <LogIn className="w-4 h-4" />
            {submitting ? 'Signing in...' : 'Log in'}
          </button>

          {import.meta.env.DEV && (
            <div className="rounded-xl bg-brand-500/5 border border-brand-500/20 p-3 text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
              <p className="font-semibold text-brand-500 dark:text-brand-300">
                Demo accounts (after running <code>npm run seed</code>):
              </p>
              <p>Student: <code>quantumfox</code> / <code>Commons123!</code></p>
              <p>Moderator: <code>hill_guardian</code> / <code>Commons123!</code></p>
              <p>Admin: <code>commons_admin</code> / <code>Commons123!</code></p>
            </div>
          )}
        </form>

        <p className="text-center text-sm text-slate-500">
          New to NITH Commons?{' '}
          <Link to="/register" className="text-brand-500 font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
