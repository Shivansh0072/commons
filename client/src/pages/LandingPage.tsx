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
import { MountainBackdrop } from '../components/three/MountainBackdrop';
import { BrandLogo } from '../components/ui/BrandLogo';
import { FloatingOrbitIcons } from '../components/ui/FloatingOrbitIcons';
import { FadeUp, SpotlightCard } from '../components/ui/Motion';

export function LandingPage() {
  const { user, isLoading } = useAuth();

  if (!isLoading && user?.isEmailVerified && user.profileCompleted) {
    return <Navigate to="/home" replace />;
  }

  return (
    <div className="relative min-h-screen bg-[#060814] text-[#F4F6FB] overflow-x-hidden">
      {/* Animated Textured Dhauladhar Mountain Backdrop */}
      <MountainBackdrop />

      {/* Floating Glass Navbar */}
      <header className="sticky top-4 z-30 max-w-6xl mx-auto px-4 sm:px-5">
        <div className="rounded-full px-4 sm:px-6 h-16 bg-[#090D1F]/65 backdrop-blur-2xl border border-white/[0.1] shadow-[0_8px_32px_rgba(0,0,0,0.45)] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <BrandLogo size="md" className="group-hover:scale-105 transition-transform" />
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
      <section className="relative z-10 max-w-6xl mx-auto px-5 pt-14 pb-16 lg:pt-20">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-8 items-center">
          <div className="space-y-7">
            <FadeUp delay={0.05}>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] backdrop-blur-xl border border-indigo-200/20 text-xs font-medium text-indigo-100 shadow-lg">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34D399] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#34D399]" />
                </span>
                Verified students only · <span className="font-mono text-white">@nith.ac.in</span>
              </div>
            </FadeUp>

            <FadeUp delay={0.12}>
              <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05]">
                The quiet social layer of{' '}
                <span className="bg-gradient-to-r from-[#C4B5FD] via-[#E0E7FF] to-[#A5B4FC] bg-clip-text text-transparent">
                  NIT Hamirpur.
                </span>
              </h1>
            </FadeUp>

            <FadeUp delay={0.2}>
              <p className="text-base sm:text-lg text-slate-300/90 leading-relaxed max-w-xl">
                Verify once with your institutional email, then choose your own pseudonymous
                identity. Share freely, discover peers across branches, organize friends privately,
                and chat in real time.
              </p>
            </FadeUp>

            <FadeUp delay={0.28}>
              <div className="flex flex-wrap gap-3.5">
                <Link to="/register" className="btn-primary px-6 py-3.5 rounded-full text-sm">
                  Create Your Profile <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="px-6 py-3.5 rounded-full text-sm font-medium text-slate-100 bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.14] backdrop-blur-xl transition-all"
                >
                  Sign In
                </Link>
              </div>
            </FadeUp>

            <FadeUp delay={0.34}>
              <p className="text-xs text-slate-300/75 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#34D399] shrink-0" />
                Real names, roll numbers, and emails remain strictly private.
              </p>
            </FadeUp>
          </div>

          {/* Classy Animated Floating Icon Orbit over the Mountain Horizon */}
          <div className="relative pt-4 lg:pt-0">
            <FloatingOrbitIcons />
          </div>
        </div>
      </section>

      {/* Minimal Glass Feature Grid */}
      <section className="relative z-10 max-w-6xl mx-auto px-5 pb-24 pt-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Lock,
              accent: 'text-indigo-200 bg-indigo-500/15 border-indigo-300/25',
              title: 'Verified Privacy',
              desc: 'Email verification gates access, while your public identity stays completely separate.',
            },
            {
              icon: Ghost,
              accent: 'text-purple-200 bg-purple-500/15 border-purple-300/25',
              title: 'Anonymous Posting',
              desc: 'Discuss academics, placements, and hostel life freely as Anonymous NITHian.',
            },
            {
              icon: Users,
              accent: 'text-emerald-200 bg-emerald-500/15 border-emerald-300/25',
              title: 'Friends & Labels',
              desc: 'Connect by username and sort friends into private categories only you can see.',
            },
            {
              icon: MessageCircle,
              accent: 'text-sky-200 bg-sky-500/15 border-sky-300/25',
              title: 'Real-Time Chat',
              desc: 'Instant Socket.IO messaging with typing indicators, online dots, and read ticks.',
            },
          ].map((f) => (
            <SpotlightCard
              key={f.title}
              className="p-5 space-y-3 bg-[#090D1F]/60 border-white/[0.1] backdrop-blur-2xl"
            >
              <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${f.accent}`}>
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-base text-white">{f.title}</h3>
              <p className="text-xs text-slate-300/80 leading-relaxed">{f.desc}</p>
            </SpotlightCard>
          ))}
        </div>

        <SpotlightCard className="mt-8 p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#090D1F]/65 border-indigo-300/20 backdrop-blur-2xl">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-300/25 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-indigo-200" />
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
