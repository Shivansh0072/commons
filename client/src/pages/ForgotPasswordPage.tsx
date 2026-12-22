import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [devPreview, setDevPreview] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post<{ message: string; devOtpPreview?: string }>(
        '/auth/forgot-password',
        { email }
      );
      if (data.devOtpPreview) setDevPreview(data.devOtpPreview);
      toast({ title: 'Reset code sent', description: data.message, variant: 'success' });
      setStep(2);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/auth/reset-password', { email, otp, newPassword, confirmPassword });
      toast({ title: 'Password reset!', description: 'Please log in with your new password.', variant: 'success' });
      navigate('/login');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-[#090b10]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-500/15 text-brand-400 flex items-center justify-center mx-auto">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Reset password</h1>
          <p className="text-sm text-slate-500">
            {step === 1 ? 'We’ll email a 6-digit recovery code' : 'Enter the code and choose a new password'}
          </p>
        </div>

        <form onSubmit={step === 1 ? handleRequest : handleReset} className="card p-6 space-y-4">
          {devPreview && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs p-3">
              Dev Mode OTP: <code className="font-bold">{devPreview}</code>
            </div>
          )}
          {error && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium mb-1.5">Institutional Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="you@nith.ac.in"
              required
              disabled={step === 2}
            />
          </div>

          {step === 2 && (
            <>
              <div>
                <label className="block text-xs font-medium mb-1.5">6-Digit Code</label>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="input-field text-center text-xl tracking-[0.35em] font-bold"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-field"
                  minLength={8}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field"
                  required
                />
              </div>
            </>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Please wait...' : step === 1 ? 'Send Reset Code' : 'Reset Password'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          <Link to="/login" className="text-brand-500 hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
