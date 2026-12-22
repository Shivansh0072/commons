import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  Ghost,
  Lock,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { user, isLoading } = useAuth();

  if (!isLoading && user?.isEmailVerified && user.profileCompleted) {
    return <Navigate to="/home" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090b10] text-slate-900 dark:text-slate-100 overflow-x-hidden">
      {/* Subtle Ambient Glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-brand-600/20 blur-[130px] rounded-full" />
        <div className="absolute top-[40%] -right-40 w-[500px] h-[500px] bg-violet-600/15 blur-[130px] rounded-full" />
      </div>

      {/* Header */}
      <header className="relative z-10 max-w-6xl mx-auto px-5 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-white font-black shadow-lg shadow-brand-500/30">
            N
          </div>
          <span className="font-bold text-lg tracking-tight">NITH Commons</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-secondary rounded-full px-5 py-2 text-xs sm:text-sm">
            Log in
          </Link>
          <Link to="/register" className="btn-primary rounded-full px-5 py-2 text-xs sm:text-sm">
            Join with @nith.ac.in
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-5 pt-12 pb-20 lg:pt-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/25 text-brand-500 dark:text-brand-300 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              Exclusively for verified @nith.ac.in students
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              The private social layer of{' '}
              <span className="bg-gradient-to-r from-brand-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                NIT Hamirpur.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
              Verify once with your campus email, then choose your own pseudonymous identity.
              Discuss freely, post anonymously, discover students across branches, organize
              friends, and chat in real time.
            </p>

            <div className="flex flex-wrap gap-3.5">
              <Link to="/register" className="btn-primary px-6 py-3.5 rounded-full text-sm">
                Create Pseudonymous Profile <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/login" className="btn-secondary px-6 py-3.5 rounded-full text-sm">
                I already have an account
              </Link>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-500">
              Independent student project • Real names, roll numbers, and emails are never publicly displayed.
            </p>
          </div>

          {/* Interactive Preview Card Stack */}
          <div className="relative space-y-4">
            <div className="card p-5 space-y-3 border-white/10 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center">
                    <Ghost className="w-4 h-4 text-violet-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Anonymous NITHian</p>
                    <p className="text-[11px] text-slate-400">Confessions • 4m ago</p>
                  </div>
                </div>
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-400 font-semibold">
                  Anonymous
                </span>
              </div>
              <h3 className="font-bold text-base">
                Rainy evenings near the auditorium hit completely differently.
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clouds rolling straight through the hills after 5 PM labs is pure peace.
              </p>
              <div className="flex items-center gap-4 text-xs text-slate-400 pt-1">
                <span className="text-brand-400 font-semibold">▲ 42 upvotes</span>
                <span>14 replies</span>
              </div>
            </div>

            <div className="card p-4 sm:ml-10 flex items-center justify-between gap-3 border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold">
                  Q
                </div>
                <div>
                  <p className="text-sm font-semibold">@quantumfox</p>
                  <p className="text-[11px] text-slate-400">Private label: Close Friends</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400" /> Online
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="relative z-10 max-w-6xl mx-auto px-5 pb-24">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Lock,
              title: 'Verified Privacy',
              desc: 'Email verification gates access, while your public profile stays completely separate.',
            },
            {
              icon: Ghost,
              title: 'Anonymous Posting',
              desc: 'Ask honest questions about academics, placements, and hostel life as Anonymous NITHian.',
            },
            {
              icon: Users,
              title: 'Friends & Labels',
              desc: 'Connect by username and organize friends into private categories only you can see.',
            },
            {
              icon: MessageCircle,
              title: 'Real-Time Chat',
              desc: 'Instant Socket.IO messaging with typing indicators, online status, and read receipts.',
            },
          ].map((f) => (
            <div key={f.title} className="card p-5 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center">
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm">{f.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 card p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-brand-500/20">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-brand-400 shrink-0" />
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Built by students, for students — with moderation, reporting, and blocking from day one.
            </p>
          </div>
          <Link to="/register" className="btn-primary rounded-full shrink-0">
            Get Started Free
          </Link>
        </div>
      </section>
    </div>
  );
}
