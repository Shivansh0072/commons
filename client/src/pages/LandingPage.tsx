import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  Ghost,
  Lock,
  MessageCircle,
  Moon,
  Play,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { BrandLogo } from '../components/ui/BrandLogo';
import { AmbientMotionBg } from '../components/ui/AmbientMotionBg';
import { FloatingOrbitIcons } from '../components/ui/FloatingOrbitIcons';
import { FadeUp } from '../components/ui/Motion';

export function LandingPage() {
  const { user, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (!isLoading && user?.isEmailVerified && user.profileCompleted) {
    return <Navigate to="/home" replace />;
  }

  return (
    <div className="relative min-h-screen bg-[#F7F6F3] dark:bg-[#0B0D11] overflow-x-hidden">
      <AmbientMotionBg />
      {/* Distinct Frosted Gradient Header */}
      <header className="sticky top-0 z-30 navbar-surface">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandLogo size="sm" />
            <span className="font-display font-semibold text-base tracking-tight">
              NITH Commons
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-black/[0.05] dark:hover:bg-white/[0.08] text-slate-600 dark:text-slate-300 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-300/90" strokeWidth={1.8} />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={1.8} />
              )}
            </button>
            <Link to="/login" className="btn-secondary px-4 py-1.5 text-xs sm:text-sm">
              Log in
            </Link>
            <Link to="/register" className="btn-primary px-4 sm:px-5 py-1.5 text-xs sm:text-sm">
              Join
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-6xl mx-auto px-5 pt-16 pb-20 lg:pt-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <FadeUp delay={0.04}>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/80 dark:bg-white/[0.06] border border-[#E7E5DF] dark:border-white/[0.1] text-xs font-medium text-slate-600 dark:text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Verified students only · <span className="font-mono">@nith.ac.in</span>
              </div>
            </FadeUp>

            <FadeUp delay={0.1}>
              <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[1.06] text-[#14161A] dark:text-white">
                The campus space built for{' '}
                <span className="text-aurora">real conversations.</span>
              </h1>
            </FadeUp>

            <FadeUp delay={0.16}>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg">
                Verify once with your institutional email, pick a pseudonymous handle,
                discuss freely, organize friends privately, and chat in real time.
              </p>
            </FadeUp>

            <FadeUp delay={0.22}>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link to="/register" className="btn-primary px-6 py-3 text-sm">
                  Create account <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/intro" className="btn-secondary px-5 py-3 text-sm">
                  <Play className="w-3.5 h-3.5 fill-current" /> Watch intro
                </Link>
              </div>
            </FadeUp>

            <FadeUp delay={0.28}>
              <p className="text-xs text-slate-500 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={1.8} />
                Your real name, roll number, and email are never shown publicly.
              </p>
            </FadeUp>
          </div>

          <FloatingOrbitIcons />
        </div>
      </section>

      {/* Calm Real Feature Row — Translucent Tinted Icons */}
      <section className="relative z-10 max-w-6xl mx-auto px-5 pb-24">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Lock,
              tint: 'bg-sky-500/[0.1] text-sky-600 dark:text-sky-400 border-sky-500/15',
              title: 'Verified Privacy',
              desc: 'Email verification gates entry while your public profile stays separate.',
            },
            {
              icon: Ghost,
              tint: 'bg-stone-500/[0.1] text-stone-700 dark:text-stone-300 border-stone-500/15',
              title: 'Anonymous Posts',
              desc: 'Share honest thoughts on campus life, academics, and placements.',
            },
            {
              icon: Users,
              tint: 'bg-emerald-500/[0.1] text-emerald-600 dark:text-emerald-400 border-emerald-500/15',
              title: 'Private Labels',
              desc: 'Organize friends into personal categories only you can see.',
            },
            {
              icon: MessageCircle,
              tint: 'bg-amber-500/[0.11] text-amber-600 dark:text-amber-400 border-amber-500/20',
              title: 'Real-Time Chat',
              desc: 'Fast 1-to-1 messaging with typing status, presence, and read ticks.',
            },
          ].map((f) => (
            <div key={f.title} className="card-hover p-5 space-y-3">
              <div className={`w-10 h-10 rounded-xl border backdrop-blur-md flex items-center justify-center ${f.tint}`}>
                <f.icon className="w-5 h-5" strokeWidth={1.7} />
              </div>
              <h3 className="font-display font-semibold text-[15px]">{f.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
