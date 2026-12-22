import { motion } from 'framer-motion';
import {
  Bell,
  Compass,
  Ghost,
  Heart,
  Users,
} from 'lucide-react';

const TILES = [
  {
    icon: Users,
    label: 'Friends',
    tint: 'bg-sky-500/[0.10] text-sky-600 dark:text-sky-300 border-sky-500/20',
    position: 'top-[6%] left-1/2 -translate-x-1/2',
    delay: 0.1,
    floatY: [-4, 5, -4],
    duration: 5.8,
  },
  {
    icon: Ghost,
    label: 'Anonymous',
    tint: 'bg-stone-500/[0.10] text-stone-700 dark:text-stone-300 border-stone-500/20',
    position: 'top-[25%] left-[5%] sm:left-[7%]',
    delay: 0.2,
    floatY: [5, -4, 5],
    duration: 6.4,
  },
  {
    icon: Compass,
    label: 'Explore',
    tint: 'bg-teal-500/[0.10] text-teal-600 dark:text-teal-300 border-teal-500/20',
    position: 'top-[24%] right-[4%] sm:right-[6%]',
    delay: 0.3,
    floatY: [-5, 4, -5],
    duration: 6.1,
  },
  {
    icon: Heart,
    label: 'Besties',
    tint: 'bg-amber-500/[0.11] text-amber-600 dark:text-amber-300 border-amber-500/25',
    position: 'bottom-[13%] left-[10%] sm:left-[13%]',
    delay: 0.4,
    floatY: [4, -5, 4],
    duration: 6.6,
  },
  {
    icon: Bell,
    label: 'Updates',
    tint: 'bg-emerald-500/[0.10] text-emerald-600 dark:text-emerald-300 border-emerald-500/20',
    position: 'bottom-[13%] right-[10%] sm:right-[13%]',
    delay: 0.5,
    floatY: [-4, 5, -4],
    duration: 6.2,
  },
];

/**
 * FloatingOrbitIcons — Quiet, real frosted-glass icon constellation.
 * Uses subtle semi-transparent tinted icons (cool slate/teal + warm amber/stone)
 * with hairline borders — zero loud neon glows.
 */
export function FloatingOrbitIcons() {
  return (
    <div className="relative w-full max-w-[460px] aspect-[1/0.86] mx-auto select-none flex items-center justify-center">
      {/* Hairline subtle orbital ring */}
      <svg
        viewBox="0 0 460 380"
        className="absolute inset-0 w-full h-full pointer-events-none"
        fill="none"
      >
        <ellipse
          cx="230"
          cy="192"
          rx="168"
          ry="112"
          transform="rotate(-6 230 192)"
          className="stroke-slate-400/25 dark:stroke-white/[0.1]"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <ellipse
          cx="230"
          cy="194"
          rx="108"
          ry="42"
          transform="rotate(-14 230 194)"
          className="stroke-slate-400/30 dark:stroke-white/[0.12]"
          strokeWidth="1"
        />
      </svg>

      {/* Center crisp C icon resting in a subtle frosted square */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1, y: [0, -5, 0] }}
        transition={{
          opacity: { duration: 0.55 },
          scale: { duration: 0.55 },
          y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="relative z-10 p-2.5 rounded-[30px] bg-white/80 dark:bg-white/[0.06] backdrop-blur-2xl border border-[#E7E5DF] dark:border-white/[0.12] shadow-[0_14px_40px_rgba(15,23,42,0.08)]"
      >
        <img
          src="/logo.jpg"
          alt="NITH Commons"
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-[22px] object-cover bg-white"
        />
      </motion.div>

      {/* 5 Delicate Semi-Transparent Frosted Icons */}
      {TILES.map((item) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1, y: item.floatY }}
            transition={{
              opacity: { duration: 0.5, delay: item.delay },
              scale: { duration: 0.5, delay: item.delay },
              y: { duration: item.duration, repeat: Infinity, ease: 'easeInOut', delay: item.delay },
            }}
            whileHover={{ scale: 1.08 }}
            className={`group absolute z-20 ${item.position} cursor-default`}
          >
            <div
              className={`w-12 h-12 rounded-2xl backdrop-blur-xl border flex items-center justify-center shadow-[0_4px_16px_rgba(15,23,42,0.06)] transition-all ${item.tint}`}
            >
              <Icon className="w-5 h-5 opacity-90" strokeWidth={1.7} />
            </div>
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium text-slate-500 dark:text-slate-300">
              {item.label}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
