import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Ghost,
  Lock,
  MessageCircle,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { BrandLogo } from '../components/ui/BrandLogo';
import { FloatingOrbitIcons } from '../components/ui/FloatingOrbitIcons';
import { FadeUp, SpotlightCard } from '../components/ui/Motion';

export function LandingPage() {
  const { user, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (!isLoading && user?.isEmailVerified && user.profileCompleted) {
    return <Navigate to="/home" replace />;
  }

  return (
    <div className="relative min-h-screen ios-ambient-bg overflow-x-hidden">
      {/* Vibrant softly breathing iOS mesh orbs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <motion.div
          animate={{ x: [-20, 30, -20], y: [-10, 25, -10], scale: [1, 1.08, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full bg-[#2563EB]/25 dark:bg-[#2563EB]/30 blur-[120px]"
        />
        <motion.div
          animate={{ x: [20, -25, 20], y: [10, -20, 10], scale: [1.05, 0.96, 1.05] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[15%] -right-24 w-[480px] h-[480px] rounded-full bg-[#0EA5E9]/22 dark:bg-[#0EA5E9]/28 blur-[120px]"
        />
        <motion.div
          animate={{ x: [-15, 25, -15], y: [15, -15, 15] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-32 left-1/3 w-[540px] h-[420px] rounded-full bg-[#10B981]/22 dark:bg-[#10B981]/24 blur-[120px]"
        />
      </div>

      {/* Floating iOS Glass Navigation Pill */}
      <header className="sticky top-4 z-30 max-w-6xl mx-auto px-4 sm:px-5">
        <div className="rounded-full px-4 sm:px-5 h-16 glass flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <BrandLogo size="md" className="group-hover:scale-105 transition-transform" />
            <span className="font-display font-bold text-base sm:text-lg tracking-tight">
              NITH Commons
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-full bg-white/70 dark:bg-white/[0.08] border border-slate-200/70 dark:border-white/15 hover:scale-105 transition-all"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-sky-600" />}
            </button>
            <Link
              to="/login"
              className="btn-secondary rounded-full px-4 py-2 text-xs sm:text-sm"
            >
              Log in
            </Link>
            <Link to="/register" className="btn-primary rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm">
              Join
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-6xl mx-auto px-5 pt-14 pb-16 lg:pt-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          <div className="space-y-7">
            <FadeUp delay={0.05}>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-semibold">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34C759] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#34C759]" />
                </span>
                Verified campus only · <span className="font-mono text-sky-600 dark:text-sky-300">@nith.ac.in</span>
              </div>
            </FadeUp>

            <FadeUp delay={0.12}>
              <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[1.04]">
                The vibrant social space of{' '}
                <span className="text-aurora">NIT Hamirpur.</span>
              </h1>
            </FadeUp>

            <FadeUp delay={0.2}>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Verify once with your campus email, then choose your own pseudonymous vibe.
                Discuss anonymously, discover friends across branches, organize close circles
                privately, and chat in real time.
              </p>
            </FadeUp>

            <FadeUp delay={0.28}>
              <div className="flex flex-wrap gap-3.5">
                <Link to="/register" className="btn-primary px-6 py-3.5 text-sm">
                  Get Started <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/login" className="btn-secondary px-6 py-3.5 text-sm">
                  I already have an account
                </Link>
              </div>
            </FadeUp>

            <FadeUp delay={0.34}>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 font-medium">
                <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
                Real names, roll numbers, and emails are never publicly displayed.
              </p>
            </FadeUp>
          </div>

          {/* Vibrant iOS App-Icon Orbit Showcase */}
          <div className="relative pt-4 lg:pt-0">
            <FloatingOrbitIcons />
          </div>
        </div>
      </section>

      {/* Vibrant iOS Liquid Glass Bento Cards */}
      <section className="relative z-10 max-w-6xl mx-auto px-5 pb-24 pt-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Lock,
              gradient: 'from-[#0A84FF] to-[#38BDF8]',
              glow: 'shadow-[0_8px_20px_rgba(10,132,255,0.35)]',
              title: 'Verified Privacy',
              desc: 'Email verification gates access, while your public identity stays completely separate.',
            },
            {
              icon: Ghost,
              gradient: 'from-[#BF5AF2] to-[#5E5CE6]',
              glow: 'shadow-[0_8px_20px_rgba(191,90,242,0.35)]',
              title: 'Anonymous Posting',
              desc: 'Share freely about academics, placements, and hostel life as Anonymous NITHian.',
            },
            {
              icon: Users,
              gradient: 'from-[#34C759] to-[#14B8A6]',
              glow: 'shadow-[0_8px_20px_rgba(52,199,89,0.35)]',
              title: 'Friends & Labels',
              desc: 'Connect by username and sort friends into private categories only you can see.',
            },
            {
              icon: MessageCircle,
              gradient: 'from-[#FF375F] to-[#FF9F0A]',
              glow: 'shadow-[0_8px_20px_rgba(255,55,95,0.35)]',
              title: 'Real-Time Chat',
              desc: 'Instant Socket.IO messaging with typing indicators, online dots, and read ticks.',
            },
          ].map((f) => (
            <SpotlightCard key={f.title} className="p-6 space-y-3.5">
              <div
                className={`w-12 h-12 rounded-[16px] bg-gradient-to-br ${f.gradient} ${f.glow} text-white flex items-center justify-center border border-white/35`}
              >
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-base">{f.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{f.desc}</p>
            </SpotlightCard>
          ))}
        </div>

        <SpotlightCard className="mt-8 p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-[14px] bg-gradient-to-br from-[#2563EB] via-[#0EA5E9] to-[#10B981] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(14,165,233,0.35)] shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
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
