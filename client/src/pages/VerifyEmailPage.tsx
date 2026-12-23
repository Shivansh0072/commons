import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { AmbientMotionBg } from '../components/ui/AmbientMotionBg';

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setSessionFromVerify } = useAuth();
  const { toast } = useToast();

  const initialState = (location.state as { email?: string; devOtpPreview?: string }) || {};
  const [email, setEmail] = useState(initialState.email || '');
  const [otp, setOtp] = useState('');
  const [devPreview, setDevPreview] = useState(initialState.devOtpPreview || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/verify-email', { email, otp });
      setSessionFromVerify(data.user, data.token);
      toast({ title: 'Email verified!', description: 'Now create your public username.', variant: 'success' });
      navigate('/onboarding', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setError('Enter your institutional email first.');
      return;
    }
    try {
      const { data } = await api.post<{ message: string; devOtpPreview?: string }>(
        '/auth/resend-otp',
        { email }
      );
      if (data.devOtpPreview) setDevPreview(data.devOtpPreview);
      toast({ title: 'Code sent', description: data.message, variant: 'success' });
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 bg-[#F7F6F3] dark:bg-[#0B0D11]">
      <AmbientMotionBg />
      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-500/15 text-brand-400 flex items-center justify-center mx-auto">
            <MailCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Verify your email</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Enter the 6-digit code sent to your NIT institutional inbox
          </p>
        </div>

        <form onSubmit={handleVerify} className="card p-6 space-y-4">
          {devPreview && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-500 dark:text-amber-300 text-xs p-3">
              <strong>Dev Mode Preview:</strong> SMTP is not configured locally, so your OTP is{' '}
              <code className="font-mono font-bold text-sm">{devPreview}</code>
            </div>
          )}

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
              placeholder="you@nit-domain.ac.in"
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-slate-300">
              6-Digit Code
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="123456"
              className="input-field text-center text-2xl tracking-[0.4em] font-bold"
              required
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Verifying...' : 'Verify & Continue'}
          </button>

          <button
            type="button"
            onClick={handleResend}
            className="w-full text-xs text-brand-500 hover:underline font-medium pt-1"
          >
            Didn’t receive a code? Resend OTP
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          <Link to="/login" className="hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
