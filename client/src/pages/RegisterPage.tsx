import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { BrandLogo } from '../components/ui/BrandLogo';
import { AmbientMotionBg } from '../components/ui/AmbientMotionBg';
import { useToast } from '../context/ToastContext';

export function RegisterPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post<{ email: string; message: string; devOtpPreview?: string }>(
        '/auth/register',
        { email, password, confirmPassword }
      );
      toast({
        title: 'Verification code sent!',
        description: data.devOtpPreview
          ? `Dev mode OTP: ${data.devOtpPreview}`
          : data.message,
        variant: 'success',
      });
      navigate('/verify-email', {
        state: { email: data.email, devOtpPreview: data.devOtpPreview },
      });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 bg-[#F7F6F3] dark:bg-[#0B0D11]">
      <AmbientMotionBg />
      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center justify-center mb-2">
            <BrandLogo size="lg" />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Join NITH Commons</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Verify with your official <span className="font-semibold text-brand-500">@nith.ac.in</span> email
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
              Institutional Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="yourid@nith.ac.in"
              className="input-field"
              required
              autoFocus
            />
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Used strictly for verification — never shown publicly.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-slate-300">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 chars with a letter & number"
              className="input-field"
              minLength={8}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-slate-300">
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat your password"
              className="input-field"
              required
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Creating account...' : 'Send Verification Code'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-sm text-slate-500">
          Already verified?{' '}
          <Link to="/login" className="text-brand-500 font-semibold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
