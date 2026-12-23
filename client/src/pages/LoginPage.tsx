import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/ui/BrandLogo';
import { AmbientMotionBg } from '../components/ui/AmbientMotionBg';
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
    <div className="relative min-h-screen flex items-center justify-center p-4 bg-[#EEF2F7] dark:bg-[#0A0E17]">
      <AmbientMotionBg />
      <div className="relative z-10 w-full max-w-md space-y-5">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center justify-center mb-2">
            <BrandLogo size="lg" />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Log in with your verified NIT email or username
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#10B981]" />
          <div className="p-6 space-y-4">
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
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {['NITH', 'NITT', 'NITK', 'NITR', 'NITW', 'MNNIT', '+25 NITs'].map((code) => (
            <span
              key={code}
              className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-white/80 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
            >
              {code}
            </span>
          ))}
        </div>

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
