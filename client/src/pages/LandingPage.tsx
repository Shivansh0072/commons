import { lazy, Suspense } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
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
import { FadeUp, smoothEase, SpotlightCard } from '../components/ui/Motion';

// Lazy-load Three.js so logged-in users never download the 3D bundle
const AuroraScene = lazy(() =>
  import('../components/three/AuroraScene').then((m) => ({ default: m.AuroraScene }))
);

export function LandingPage() {
  const { user, isLoading } = useAuth();

  if (!isLoading && user?.isEmailVerified && user.profileCompleted) {
    return <Navigate to="/home" replace />;
  }

  return (
    <div className="relative min-h-screen bg-[#06080F] text-[#F4F6FB] overflow-x-hidden aurora-bg">
      {/* Real-time Three.js Dhauladhar Aurora Wave (Hero Backdrop) */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Suspense fallback={null}>
          <AuroraScene className="opacity-90" />
        </Suspense>
        {/* Subtle bottom vignette so text stays ultra-readable */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#06080F]/30 via-[#06080F]/35 to-[#06080F]/95" />
        <div className="absolute inset-0 noise-overlay opacity-40" />
      </div>

      {/* Floating Glass Navbar */}
      <header className="sticky top-4 z-20 max-w-6xl mx-auto px-4 sm:px-5">
        <div className="rounded-full px-4 sm:px-6 h-16 bg-[#0B0F1A]/65 backdrop-blur-2xl border border-white/[0.09] shadow-[0_8px_32px_rgba(0,0,0,0.45)] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C5CFC] via-[#6D4CFF] to-[#22D3EE] flex items-center justify-center text-white font-display font-bold shadow-[0_0_24px_rgba(124,92,252,0.55)] group-hover:scale-105 transition-transform">
              N
            </div>
            <span className="font-display font-bold text-base sm:text-lg tracking-tight">
              NITH Commons
            </span>
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-slate-200 hover:text-white hover:bg-white/[0.07] transition-all"
            >
              Log in
            </Link>
            <Link to="/register" className="btn-primary rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm">
              Join Campus
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-6xl mx-auto px-5 pt-16 pb-20 lg:pt-24">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-7">
            <FadeUp delay={0.05}>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.05] backdrop-blur-xl border border-white/[0.12] text-xs font-medium text-cyan-200 shadow-lg">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34D399] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#34D399]" />
                </span>
                Exclusively verified <span className="font-mono text-white">@nith.ac.in</span>
              </div>
            </FadeUp>

            <FadeUp delay={0.12}>
              <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[1.04]">
                The private social layer of{' '}
                <span className="text-aurora">NIT Hamirpur.</span>
              </h1>
            </FadeUp>

            <FadeUp delay={0.2}>
              <p className="text-base sm:text-lg text-slate-300/90 leading-relaxed max-w-xl">
                Verify once with your campus email, then choose your own pseudonymous vibe.
                Drop anonymous thoughts, discover people across branches, organize friends
                privately, and chat in real time.
              </p>
            </FadeUp>

            <FadeUp delay={0.28}>
              <div className="flex flex-wrap gap-3.5">
                <Link to="/register" className="btn-primary px-6 py-3.5 rounded-full text-sm">
                  Create Pseudonymous Profile <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="px-6 py-3.5 rounded-full text-sm font-medium text-slate-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.12] backdrop-blur-xl transition-all"
                >
                  I already have an account
                </Link>
              </div>
            </FadeUp>

            <FadeUp delay={0.34}>
              <p className="text-xs text-slate-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#34D399] shrink-0" />
                Real names, roll numbers, and emails are never publicly exposed.
              </p>
            </FadeUp>
          </div>

          {/* Floating Interactive Glass Preview Stack */}
          <div className="relative space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 24, rotate: -1 }}
              animate={{ opacity: 1, y: [0, -8, 0], rotate: -1 }}
              transition={{
                opacity: { duration: 0.6, delay: 0.25, ease: smoothEase },
                y: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="rounded-3xl p-5 space-y-3 bg-[#0E1322]/75 backdrop-blur-2xl border border-white/[0.12] shadow-[0_24px_60px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)]"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7C5CFC]/30 to-[#E879F9]/30 border border-white/15 flex items-center justify-center">
                    <Ghost className="w-4.5 h-4.5 text-[#E879F9]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Anonymous NITHian</p>
                    <p className="text-[11px] text-slate-400 font-mono">confessions • 4m ago</p>
                  </div>
                </div>
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#E879F9]/15 text-[#F0ABFC] border border-[#E879F9]/30 font-semibold">
                  Anonymous
                </span>
              </div>
              <h3 className="font-display font-bold text-base text-white leading-snug">
                Rainy evenings near the auditorium hit completely differently.
              </h3>
              <p className="text-xs text-slate-300/80 leading-relaxed">
                Clouds rolling straight through the Dhauladhars after 5 PM labs is unreal peace.
              </p>
              <div className="flex items-center gap-4 text-xs pt-1">
                <span className="text-[#22D3EE] font-semibold">▲ 42 upvotes</span>
                <span className="text-slate-400">14 replies</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 26, rotate: 1 }}
              animate={{ opacity: 1, y: [0, 7, 0], rotate: 1 }}
              transition={{
                opacity: { duration: 0.6, delay: 0.38, ease: smoothEase },
                y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 },
              }}
              className="rounded-3xl p-4 sm:ml-10 flex items-center justify-between gap-3 bg-[#0E1322]/75 backdrop-blur-2xl border border-white/[0.12] shadow-[0_20px_50px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.1)]"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#22D3EE] to-[#34D399] flex items-center justify-center text-[#06080F] font-display font-bold">
                  Q
                </div>
                <div>
                  <p className="text-sm font-semibold font-mono text-white">@quantumfox</p>
                  <p className="text-[11px] text-slate-400">Private label: Close Friends</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#34D399] font-medium px-2.5 py-1 rounded-full bg-[#34D399]/10 border border-[#34D399]/25">
                <span className="w-2 h-2 rounded-full bg-[#34D399]" /> Online
              </span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Bento Feature Grid with Cursor-Tracking Spotlight */}
      <section className="relative z-10 max-w-6xl mx-auto px-5 pb-24">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Lock,
              accent: 'text-[#22D3EE] bg-[#22D3EE]/10 border-[#22D3EE]/25',
              title: 'Verified Privacy',
              desc: 'Email verification gates access, while your public profile stays completely separate.',
            },
            {
              icon: Ghost,
              accent: 'text-[#E879F9] bg-[#E879F9]/10 border-[#E879F9]/25',
              title: 'Anonymous Posting',
              desc: 'Speak freely about academics, placements, and hostel life as Anonymous NITHian.',
            },
            {
              icon: Users,
              accent: 'text-[#34D399] bg-[#34D399]/10 border-[#34D399]/25',
              title: 'Friends & Labels',
              desc: 'Connect by username and organize friends into private categories only you see.',
            },
            {
              icon: MessageCircle,
              accent: 'text-[#A78BFA] bg-[#7C5CFC]/15 border-[#7C5CFC]/30',
              title: 'Real-Time Chat',
              desc: 'Instant Socket.IO messaging with typing indicators, online dots, and read ticks.',
            },
          ].map((f) => (
            <SpotlightCard key={f.title} className="p-5 space-y-3 bg-[#0C101B]/70 border-white/[0.09]">
              <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${f.accent}`}>
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-base text-white">{f.title}</h3>
              <p className="text-xs text-slate-300/80 leading-relaxed">{f.desc}</p>
            </SpotlightCard>
          ))}
        </div>

        <SpotlightCard className="mt-8 p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#0C101B]/75 border-brand-400/25">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#7C5CFC]/30 to-[#22D3EE]/30 border border-white/15 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-[#22D3EE]" />
            </div>
            <p className="text-sm text-slate-200">
              Built by students, for students — with moderation, reporting, and blocking from day one.
            </p>
          </div>
          <Link to="/register" className="btn-primary rounded-full px-6 shrink-0">
            Get Started Free
          </Link>
        </SpotlightCard>
      </section>
    </div>
  );
}
