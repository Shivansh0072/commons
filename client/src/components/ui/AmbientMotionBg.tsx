import { motion } from 'framer-motion';

/**
 * AmbientMotionBg — Sober, elegant editorial motion-graphics background.
 *
 * Designed for high craft without distraction:
 * - Soft architectural dot grid fading gently at the viewport edges
 * - Two slow cool-and-warm silk aura washes (sky mist + warm sand/amber + sage)
 * - Subtle sweeping SVG contour lines with quiet traveling light pulses
 * - Minimal floating dust motes (GPU transform/opacity only, 60fps smooth)
 */
const MOTES = [
  { left: '12%', top: '24%', size: 4, delay: 0, dur: 14, tint: 'bg-sky-500/25 dark:bg-sky-300/20' },
  { left: '28%', top: '68%', size: 3, delay: 1.5, dur: 17, tint: 'bg-amber-500/25 dark:bg-amber-300/20' },
  { left: '46%', top: '18%', size: 3.5, delay: 3, dur: 16, tint: 'bg-teal-500/25 dark:bg-teal-300/20' },
  { left: '67%', top: '74%', size: 4, delay: 0.8, dur: 19, tint: 'bg-sky-500/20 dark:bg-sky-300/18' },
  { left: '82%', top: '28%', size: 3, delay: 2.4, dur: 15, tint: 'bg-orange-400/25 dark:bg-amber-200/18' },
  { left: '91%', top: '62%', size: 3.5, delay: 4, dur: 18, tint: 'bg-emerald-500/25 dark:bg-emerald-300/18' },
];

export function AmbientMotionBg({ subtle = false }: { subtle?: boolean }) {
  return (
    <div
      className={`fixed inset-0 z-0 pointer-events-none overflow-hidden select-none ${
        subtle ? 'opacity-70' : 'opacity-100'
      }`}
      aria-hidden="true"
    >
      {/* 1. Architectural dot-matrix grid with radial edge fade */}
      <div
        className="absolute inset-0 text-slate-900/[0.06] dark:text-white/[0.055]"
        style={{
          backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          maskImage: 'radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 100%)',
        }}
      />

      {/* 2. Slow-breathing cool + warm silk washes */}
      <motion.div
        animate={{ x: [-24, 32, -24], y: [-12, 22, -12], scale: [1, 1.07, 1] }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-36 -left-24 w-[520px] h-[460px] rounded-full blur-[110px] bg-sky-400/[0.16] dark:bg-sky-500/[0.14]"
      />
      <motion.div
        animate={{ x: [22, -28, 22], y: [8, -24, 8], scale: [1.04, 0.96, 1.04] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[18%] -right-28 w-[480px] h-[440px] rounded-full blur-[115px] bg-amber-300/[0.18] dark:bg-amber-400/[0.09]"
      />
      <motion.div
        animate={{ x: [-16, 26, -16], y: [14, -18, 14] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-36 left-[28%] w-[560px] h-[400px] rounded-full blur-[120px] bg-emerald-400/[0.13] dark:bg-teal-400/[0.11]"
      />

      {/* 3. Elegant sweeping contour lines with traveling subtle light dashes */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
        fill="none"
      >
        <defs>
          <linearGradient id="ambient-stroke-cool" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0284C7" stopOpacity="0" />
            <stop offset="45%" stopColor="#0284C7" stopOpacity="0.22" />
            <stop offset="75%" stopColor="#0D9488" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ambient-stroke-warm" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D97742" stopOpacity="0" />
            <stop offset="40%" stopColor="#D97742" stopOpacity="0.2" />
            <stop offset="75%" stopColor="#F59E0B" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Quiet static base contours */}
        <path
          d="M-80,250 C220,120 470,380 780,240 C1060,110 1260,290 1520,180"
          className="stroke-slate-500/[0.08] dark:stroke-white/[0.055]"
          strokeWidth="1.2"
        />
        <path
          d="M-80,580 C260,460 520,690 820,560 C1110,430 1290,620 1520,510"
          className="stroke-slate-500/[0.07] dark:stroke-white/[0.05]"
          strokeWidth="1.2"
        />
        <path
          d="M-80,760 C310,680 590,840 940,700 C1180,605 1350,740 1520,690"
          className="stroke-slate-500/[0.06] dark:stroke-white/[0.04]"
          strokeWidth="1"
        />

        {/* Animated traveling shimmer pulses */}
        <motion.path
          d="M-80,250 C220,120 470,380 780,240 C1060,110 1260,290 1520,180"
          stroke="url(#ambient-stroke-cool)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="180 1400"
          animate={{ strokeDashoffset: [1580, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
        />
        <motion.path
          d="M-80,580 C260,460 520,690 820,560 C1110,430 1290,620 1520,510"
          stroke="url(#ambient-stroke-warm)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="220 1500"
          animate={{ strokeDashoffset: [0, 1720] }}
          transition={{ duration: 19, repeat: Infinity, ease: 'linear' }}
        />
      </svg>

      {/* 4. Sparse gently drifting ambient motes */}
      {MOTES.map((m, i) => (
        <motion.span
          key={i}
          style={{ left: m.left, top: m.top, width: m.size, height: m.size }}
          animate={{ y: [0, -28, 0], x: [0, 10, 0], opacity: [0.3, 0.85, 0.3] }}
          transition={{ duration: m.dur, delay: m.delay, repeat: Infinity, ease: 'easeInOut' }}
          className={`absolute rounded-full ${m.tint}`}
        />
      ))}
    </div>
  );
}
