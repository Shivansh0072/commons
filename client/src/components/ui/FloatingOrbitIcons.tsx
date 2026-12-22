import { motion } from 'framer-motion';
import {
  Bell,
  Compass,
  Ghost,
  Heart,
  MessageCircle,
  Users,
} from 'lucide-react';

const IOS_TILES = [
  {
    icon: Users,
    label: 'Friends',
    gradient: 'from-[#0A84FF] to-[#38BDF8]',
    glow: 'rgba(10,132,255,0.45)',
    position: 'top-[4%] left-[50%] -translate-x-1/2',
    delay: 0.1,
    floatY: [-5, 6, -5],
    duration: 5.2,
  },
  {
    icon: Ghost,
    label: 'Anonymous',
    gradient: 'from-[#BF5AF2] to-[#5E5CE6]',
    glow: 'rgba(191,90,242,0.42)',
    position: 'top-[24%] left-[3%] sm:left-[6%]',
    delay: 0.2,
    floatY: [6, -5, 6],
    duration: 5.8,
  },
  {
    icon: Compass,
    label: 'Explore',
    gradient: 'from-[#0EA5E9] to-[#10B981]',
    glow: 'rgba(16,185,129,0.42)',
    position: 'top-[22%] right-[2%] sm:right-[5%]',
    delay: 0.3,
    floatY: [-6, 5, -6],
    duration: 5.5,
  },
  {
    icon: Heart,
    label: 'Besties',
    gradient: 'from-[#FF375F] to-[#FF9F0A]',
    glow: 'rgba(255,55,95,0.42)',
    position: 'bottom-[12%] left-[9%] sm:left-[12%]',
    delay: 0.4,
    floatY: [5, -6, 5],
    duration: 6.1,
  },
  {
    icon: Bell,
    label: 'Live Alerts',
    gradient: 'from-[#34C759] to-[#14B8A6]',
    glow: 'rgba(52,199,89,0.42)',
    position: 'bottom-[12%] right-[9%] sm:right-[12%]',
    delay: 0.5,
    floatY: [-5, 6, -5],
    duration: 5.7,
  },
];

/**
 * FloatingOrbitIcons — Vibrant iOS Liquid Glass app-icon constellation.
 * Showcases the crisp blue-to-emerald C brand icon centerpiece orbited by glossy
 * iOS-style squircle icons representing the core social pillars.
 */
export function FloatingOrbitIcons() {
  return (
    <div className="relative w-full max-w-[490px] aspect-[1/0.88] mx-auto select-none flex items-center justify-center">
      {/* Vibrant ocean-blue / cyan / emerald ambient halo */}
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.55, 0.78, 0.55] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-72 h-72 rounded-full blur-[90px] pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(14,165,233,0.45) 0%, rgba(16,185,129,0.28) 45%, rgba(37,99,235,0.12) 72%, transparent 85%)',
        }}
      />

      {/* Crisp iOS-tinted orbit rings with traveling light sparks */}
      <svg
        viewBox="0 0 500 400"
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
        fill="none"
      >
        <defs>
          <linearGradient id="ios-orbit-outer" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#10B981" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="ios-orbit-inner" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#34D399" stopOpacity="0.35" />
          </linearGradient>
          <filter id="ios-spark" x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <ellipse
          cx="250"
          cy="198"
          rx="182"
          ry="120"
          transform="rotate(-7 250 198)"
          stroke="url(#ios-orbit-outer)"
          strokeWidth="1.4"
        />

        <g transform="rotate(-16 250 202)">
          <ellipse
            id="ios-inner-path"
            cx="250"
            cy="202"
            rx="116"
            ry="44"
            stroke="url(#ios-orbit-inner)"
            strokeWidth="1.7"
          />
          <circle r="4.2" fill="#38BDF8" filter="url(#ios-spark)">
            <animateMotion dur="6.5s" repeatCount="indefinite">
              <mpath href="#ios-inner-path" />
            </animateMotion>
          </circle>
        </g>

        <g transform="rotate(-7 250 198)">
          <path
            id="ios-outer-path"
            d="M68,198 A182,120 0 1,1 432,198 A182,120 0 1,1 68,198"
            stroke="none"
          />
          <circle r="3" fill="#34D399" filter="url(#ios-spark)">
            <animateMotion dur="13s" repeatCount="indefinite">
              <mpath href="#ios-outer-path" />
            </animateMotion>
          </circle>
        </g>
      </svg>

      {/* Centerpiece iOS Squircle App Icon showcasing your crisp C monogram */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
        transition={{
          opacity: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
          scale: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
          y: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="relative z-10"
      >
        <div className="relative p-3 rounded-[34px] bg-white/65 dark:bg-white/[0.08] backdrop-blur-2xl border border-white/80 dark:border-white/20 shadow-[0_24px_60px_rgba(14,165,233,0.28),inset_0_1px_0_rgba(255,255,255,0.85)]">
          <img
            src="/logo.jpg"
            alt="NITH Commons App Icon"
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-[24px] object-cover shadow-[0_12px_28px_rgba(37,99,235,0.2)]"
          />
          <span className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full bg-gradient-to-br from-[#2563EB] to-[#10B981] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(16,185,129,0.45)] ring-4 ring-white/90 dark:ring-[#0D1322]">
            <MessageCircle className="w-4.5 h-4.5 fill-current" />
          </span>
        </div>
      </motion.div>

      {/* 5 Vibrant Glossy iOS Squircle Icon Tiles */}
      {IOS_TILES.map((item) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: 1, scale: 1, y: item.floatY }}
            transition={{
              opacity: { duration: 0.5, delay: item.delay },
              scale: { duration: 0.5, delay: item.delay },
              y: { duration: item.duration, repeat: Infinity, ease: 'easeInOut', delay: item.delay },
            }}
            whileHover={{ scale: 1.14, rotate: -3 }}
            className={`group absolute z-20 ${item.position} cursor-default`}
          >
            <div
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-[18px] bg-gradient-to-br ${item.gradient} flex items-center justify-center text-white border border-white/40 transition-transform`}
              style={{
                boxShadow: `0 12px 26px ${item.glow}, inset 0 1px 1px rgba(255,255,255,0.6)`,
              }}
            >
              <Icon className="w-5 h-5 sm:w-6 sm:h-6 drop-shadow-sm" />
            </div>

            <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/90 dark:bg-[#0D1322]/90 text-slate-800 dark:text-white border border-slate-200/80 dark:border-white/15 shadow-lg backdrop-blur-xl">
              {item.label}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
