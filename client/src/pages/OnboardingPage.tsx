import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ACADEMIC_YEARS,
  DEPARTMENTS,
  PRONOUN_OPTIONS,
  SUGGESTED_INTERESTS,
} from '../utils/constants';

export function OnboardingPage() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [username, setUsername] = useState(user?.username || '');
  const [availability, setAvailability] = useState<{
    checking: boolean;
    available?: boolean;
    reason?: string | null;
  }>({ checking: false });
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [academicYear, setAcademicYear] = useState(user?.academicYear || '');
  const [pronouns, setPronouns] = useState(user?.pronouns || '');
  const [interests, setInterests] = useState<string[]>(user?.interests || []);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const trimmed = username.trim();
    if (trimmed.length < 3) {
      setAvailability({ checking: false });
      return;
    }
    const timer = setTimeout(async () => {
      setAvailability({ checking: true });
      try {
        const { data } = await api.get<{ available: boolean; reason?: string | null }>(
          `/users/check-username?username=${encodeURIComponent(trimmed)}`
        );
        setAvailability({ checking: false, available: data.available, reason: data.reason });
      } catch {
        setAvailability({ checking: false });
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [username]);

  const toggleInterest = (tag: string) => {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : prev.length < 10 ? [...prev, tag] : prev
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (availability.available === false) {
      toast({ title: 'Choose an available username', variant: 'error' });
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.patch('/users/me', {
        username: username.trim(),
        displayName: displayName.trim() || username.trim(),
        bio: bio.trim(),
        department,
        academicYear,
        pronouns,
        interests,
        profileCompleted: true,
      });
      setUser(data.user);
      toast({ title: 'Welcome to NITH Commons!', variant: 'success' });
      navigate('/home', { replace: true });
    } catch (err) {
      toast({ title: 'Setup failed', description: extractErrorMessage(err), variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-10 bg-slate-50 dark:bg-[#090b10]">
      <div className="w-full max-w-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-500/15 text-brand-400 flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Create your public identity</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Pick a unique username. Your institutional email stays strictly private.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-5">
          <div>
            <label className="block text-xs font-medium mb-1.5">
              Unique Username <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">@</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                placeholder="quantumfox"
                className="input-field pl-8"
                minLength={3}
                maxLength={20}
                required
              />
            </div>
            <div className="mt-1.5 text-xs min-h-[18px]">
              {availability.checking && <span className="text-slate-400">Checking availability...</span>}
              {!availability.checking && availability.available === true && (
                <span className="text-emerald-500 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> @{username} is available!
                </span>
              )}
              {!availability.checking && availability.available === false && (
                <span className="text-rose-400 inline-flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" /> {availability.reason || 'Not available'}
                </span>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5">Display Name (optional)</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Quantum Fox"
                className="input-field"
                maxLength={40}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">Pronouns (optional)</label>
              <select
                value={pronouns}
                onChange={(e) => setPronouns(e.target.value)}
                className="input-field"
              >
                <option value="" className="bg-slate-900 text-white">Skip / Not set</option>
                {PRONOUN_OPTIONS.map((p) => (
                  <option key={p} value={p} className="bg-slate-900 text-white">{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5">Bio (optional)</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Exploring technology, music, and mountains."
              rows={2}
              maxLength={280}
              className="input-field resize-none"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5">Department (optional)</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="input-field"
              >
                <option value="" className="bg-slate-900 text-white">Keep private</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d} className="bg-slate-900 text-white">{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">Academic Year (optional)</label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="input-field"
              >
                <option value="" className="bg-slate-900 text-white">Keep private</option>
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y} value={y} className="bg-slate-900 text-white">{y}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-2">
              Interests (optional — helps suggest friends)
            </label>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_INTERESTS.map((tag) => {
                const selected = interests.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleInterest(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      selected
                        ? 'bg-brand-600 text-white border-brand-500'
                        : 'bg-slate-100 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-brand-500/40'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Saving profile...' : 'Enter NITH Commons'}
          </button>
        </form>
      </div>
    </div>
  );
}
