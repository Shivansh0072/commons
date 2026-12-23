import React, { useState } from 'react';
import { Lock, Save, Shield } from 'lucide-react';
import { api, extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { PrivacySettings } from '../types';
import {
  ACADEMIC_YEARS,
  DEPARTMENTS,
  PRONOUN_OPTIONS,
  SUGGESTED_INTERESTS,
} from '../utils/constants';
import { AppLayout } from '../components/layout/AppLayout';

export function SettingsPage() {
  const { user, setUser } = useAuth();
  const { toast } = useToast();

  const [username, setUsername] = useState(user?.username || '');
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [academicYear, setAcademicYear] = useState(user?.academicYear || '');
  const [pronouns, setPronouns] = useState(user?.pronouns || '');
  const [interests, setInterests] = useState<string[]>(user?.interests || []);
  const [privacy, setPrivacy] = useState<PrivacySettings>(
    user?.privacySettings || {
      searchable: true,
      allowFriendRequests: true,
      allowNonFriendProfileView: true,
      allowMessagesFromNonFriends: false,
      showOnlineStatus: true,
      showActivity: true,
      showPronouns: true,
      showDepartment: true,
      showInstitute: true,
      showReadReceipts: true,
    }
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPrivacy, setSavingPrivacy] = useState(false);

  const toggleInterest = (tag: string) => {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : prev.length < 10 ? [...prev, tag] : prev
    );
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.patch('/users/me', {
        username: username.trim(),
        displayName: displayName.trim(),
        bio: bio.trim(),
        department,
        academicYear,
        pronouns,
        interests,
      });
      setUser(data.user);
      toast({ title: 'Profile saved!', variant: 'success' });
    } catch (err) {
      toast({ title: 'Save failed', description: extractErrorMessage(err), variant: 'error' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePrivacy = async () => {
    setSavingPrivacy(true);
    try {
      const { data } = await api.patch('/users/me/privacy', privacy);
      if (user) setUser({ ...user, privacySettings: data.privacySettings });
      toast({ title: 'Privacy settings updated!', variant: 'success' });
    } catch (err) {
      toast({ title: 'Save failed', description: extractErrorMessage(err), variant: 'error' });
    } finally {
      setSavingPrivacy(false);
    }
  };

  const privacyToggles: Array<{ key: keyof PrivacySettings; label: string; desc: string }> = [
    { key: 'searchable', label: 'Appear in user search', desc: 'Let verified students find your username.' },
    { key: 'allowFriendRequests', label: 'Allow friend requests', desc: 'Receive new connection requests.' },
    { key: 'allowNonFriendProfileView', label: 'Non-friends can view profile', desc: 'Let non-friends see your public posts.' },
    { key: 'allowMessagesFromNonFriends', label: 'Allow messages from non-friends', desc: 'Otherwise only friends can DM you.' },
    { key: 'showOnlineStatus', label: 'Show online status', desc: 'Display a live green dot when you are active.' },
    { key: 'showReadReceipts', label: 'Show read receipts', desc: 'Let friends see double-check read ticks.' },
    { key: 'showInstitute', label: 'Show my NIT institute badge', desc: 'Display which NIT you belong to on your public profile and public posts.' },
    { key: 'showDepartment', label: 'Show department & year', desc: 'Display optional academic info publicly.' },
    { key: 'showPronouns', label: 'Show pronouns', desc: 'Display your self-selected pronouns on profile.' },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings & Privacy</h1>
          <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-1">
            <Lock className="w-3.5 h-3.5" /> Verified email (private): <span className="font-medium text-slate-700 dark:text-slate-300">{user?.email}</span>
          </p>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSaveProfile} className="card p-6 space-y-4">
          <h2 className="text-base font-bold">Public Identity</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                className="input-field"
                minLength={3}
                maxLength={20}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="input-field"
                maxLength={40}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={2}
              maxLength={280}
              className="input-field resize-none"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Department</label>
              <select value={department} onChange={(e) => setDepartment(e.target.value)} className="input-field">
                <option value="" className="bg-slate-900 text-white">Hidden</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d} className="bg-slate-900 text-white">{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Academic Year</label>
              <select value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="input-field">
                <option value="" className="bg-slate-900 text-white">Hidden</option>
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y} value={y} className="bg-slate-900 text-white">{y}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Pronouns</label>
              <select value={pronouns} onChange={(e) => setPronouns(e.target.value)} className="input-field">
                <option value="" className="bg-slate-900 text-white">Not set</option>
                {PRONOUN_OPTIONS.map((p) => (
                  <option key={p} value={p} className="bg-slate-900 text-white">{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-2">Interests</label>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_INTERESTS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleInterest(tag)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border ${
                    interests.includes(tag)
                      ? 'bg-brand-600 text-white border-brand-500'
                      : 'border-slate-200 dark:border-white/10 text-slate-500'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={savingProfile} className="btn-primary">
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        {/* Privacy Toggles */}
        <div className="card p-6 space-y-4">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Shield className="w-4.5 h-4.5 text-brand-500" /> Privacy Controls
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {privacyToggles.map((item) => (
              <label key={item.key} className="flex items-center justify-between gap-4 py-3 cursor-pointer">
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-slate-400">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(privacy[item.key])}
                  onChange={(e) =>
                    setPrivacy((prev) => ({ ...prev, [item.key]: e.target.checked }))
                  }
                  className="w-5 h-5 accent-brand-600 rounded"
                />
              </label>
            ))}
          </div>
          <button onClick={handleSavePrivacy} disabled={savingPrivacy} className="btn-primary">
            {savingPrivacy ? 'Saving...' : 'Save Privacy Settings'}
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
