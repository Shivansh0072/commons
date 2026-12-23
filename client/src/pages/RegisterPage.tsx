import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { AmbientMotionBg } from '../components/ui/AmbientMotionBg';
import { BrandLogo } from '../components/ui/BrandLogo';
import { useToast } from '../context/ToastContext';

interface NitInstitute {
  code: string;
  name: string;
  state: string;
  domains: string[];
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [institutes, setInstitutes] = useState<NitInstitute[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get<{ institutes: NitInstitute[] }>('/institutes')
      .then(({ data }) => setInstitutes(data.institutes || []))
      .catch(() => {});
  }, []);

  // Instant friendly detection of which NIT the typed email belongs to
  const detectedNit = useMemo(() => {
    const parts = email.trim().toLowerCase().split('@');
    if (parts.length !== 2 || !parts[1]) return null;
    const domain = parts[1];
    return (
      institutes.find((inst) =>
        inst.domains.some((d) => domain === d || domain.endsWith(`.${d}`))
      ) || null
    );
  }, [email, institutes]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post<{
        email: string;
        message: string;
        instituteName?: string;
        devOtpPreview?: string;
      }>('/auth/register', { email, password, confirmPassword });
      toast({
        title: `Verification code sent${data.instituteName ? ` (${data.instituteName})` : ''}!`,
        description: data.devOtpPreview ? `Dev mode OTP: ${data.devOtpPreview}` : data.message,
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
    <div className="relative min-h-screen flex items-center justify-center p-4 bg-[#EEF2F7] dark:bg-[#0A0E17]">
      <AmbientMotionBg />
      <div className="relative z-10 w-full max-w-md space-y-5">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center justify-center mb-2">
            <BrandLogo size="lg" />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Join NIT Commons</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Verify with your official email from any of the{' '}
            <span className="font-semibold text-sky-600 dark:text-sky-400">31 NITs</span> in India
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#10B981]" />
          <div className="p-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs p-3">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-slate-300">
              NIT Institutional Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. you@nith.ac.in / you@nitt.edu / you@nitk.edu.in"
              className="input-field"
              required
              autoFocus
            />
            {detectedNit ? (
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1.5 flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Detected: {detectedNit.name} ({detectedNit.code}) — unlocks your private campus room!
              </p>
            ) : (
              <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                Strictly for verification — your email is never shown publicly.
              </p>
            )}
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
          Already verified?{' '}
          <Link to="/login" className="text-sky-600 dark:text-sky-400 font-semibold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
