import { motion } from 'framer-motion';
import {
  Handshake,
  MessageSquareText,
  Search,
  Users,
  UsersRound,
} from 'lucide-react';

const ORBIT_TILES = [
  {
    icon: Users,
    label: 'Discover Peers',
    position: 'top-[4%] left-1/2 -translate-x-1/2',
    delay: 0.1,
    floatY: [-5, 5, -5],
    duration: 5.4,
  },
  {
    icon: MessageSquareText,
    label: 'Anonymous Posts',
    position: 'top-[24%] left-[4%] sm:left-[6%]',
    delay: 0.25,
    floatY: [6, -4, 6],
    duration: 6.1,
  },
  {
    icon: UsersRound,
    label: 'Communities',
    position: 'top-[22%] right-[2%] sm:right-[4%]',
    delay: 0.35,
    floatY: [-6, 4, -6],
    duration: 5.8,
  },
  {
    icon: Search,
    label: 'Search Usernames',
    position: 'bottom-[13%] left-[9%] sm:left-[12%]',
    delay: 0.45,
    floatY: [5, -6, 5],
    duration: 6.4,
  },
  {
    icon: Handshake,
    label: 'Private Friends',
    position: 'bottom-[13%] right-[9%] sm:right-[12%]',
    delay: 0.55,
    floatY: [-4, 6, -4],
    duration: 5.9,
  },
];

/**
 * FloatingOrbitIcons — Minimalistic, classy orbital glass constellation.
 * Centerpiece glowing chat bubble + tilted luminous orbit rings with traveling light sparks
 * + 5 interactive frosted-glass icon tiles hovering gently above the mountain horizon.
 */
export function FloatingOrbitIcons() {
  return (
    <div className="relative w-full max-w-[490px] aspect-[1/0.86] mx-auto select-none flex items-center justify-center">
      {/* Ambient Iris Back-Glow */}
      <div
        className="absolute w-60 h-60 rounded-full blur-[90px] opacity-65 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 124, 255, 0.55) 0%, rgba(99, 102, 241, 0.16) 55%, transparent 78%)',
        }}
      />

      {/* Tilted Orbit Rings & Traveling Light Sparks */}
      <svg
        viewBox="0 0 500 400"
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
        fill="none"
      >
        <defs>
          <linearGradient id="orbit-line-outer" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A5B4FC" stopOpacity="0.1" />
            <stop offset="45%" stopColor="#C4B5FD" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#818CF8" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="orbit-line-inner" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#818CF8" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#E0E7FF" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.12" />
          </linearGradient>
          <filter id="spark-glow" x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer gentle orbital ellipse connecting the tiles */}
        <ellipse
          cx="250"
          cy="198"
          rx="185"
          ry="118"
          transform="rotate(-8 250 198)"
          stroke="url(#orbit-line-outer)"
          strokeWidth="1.2"
        />

        {/* Inner luminous tilted ring sweeping around the center bubble */}
        <g transform="rotate(-17 250 202)">
          <ellipse
            id="inner-orbit-path"
            cx="250"
            cy="202"
            rx="118"
            ry="44"
            stroke="url(#orbit-line-inner)"
            strokeWidth="1.5"
          />
          <circle r="4" fill="#F8FAFF" filter="url(#spark-glow)">
            <animateMotion dur="7s" repeatCount="indefinite">
              <mpath href="#inner-orbit-path" />
            </animateMotion>
          </circle>
        </g>

        {/* Secondary slow outer spark */}
        <g transform="rotate(-8 250 198)">
          <path
            id="outer-orbit-path"
            d="M65,198 A185,118 0 1,1 435,198 A185,118 0 1,1 65,198"
            stroke="none"
          />
          <circle r="2.6" fill="#C4B5FD" filter="url(#spark-glow)">
            <animateMotion dur="14s" repeatCount="indefinite">
              <mpath href="#outer-orbit-path" />
            </animateMotion>
          </circle>
        </g>
      </svg>

      {/* Centerpiece Luminous Glass Speech Bubble */}
      <motion.div
        initial={{ opacity: 0, scale: 0.84 }}
        animate={{ opacity: 1, scale: 1, y: [0, -7, 0] }}
        transition={{
          opacity: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
          scale: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
          y: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="relative z-10 flex items-center justify-center"
        title="Real-time campus conversations"
      >
        <div
          className="relative w-32 h-24 sm:w-36 sm:h-[104px] rounded-[28px] border border-indigo-200/75 flex items-center justify-center gap-2.5 backdrop-blur-2xl"
          style={{
            background:
              'linear-gradient(145deg, rgba(167, 139, 250, 0.42) 0%, rgba(112, 99, 232, 0.24) 55%, rgba(91, 83, 198, 0.32) 100%)',
            boxShadow:
              '0 0 42px rgba(139, 124, 255, 0.55), 0 0 90px rgba(124, 92, 252, 0.25), inset 0 1px 14px rgba(255, 255, 255, 0.45)',
          }}
        >
          {/* Three softly breathing dots */}
          {[0, 0.2, 0.4].map((delay, idx) => (
            <motion.span
              key={idx}
              animate={{ opacity: [0.65, 1, 0.65], scale: [0.92, 1.12, 0.92] }}
              transition={{ duration: 2.2, repeat: Infinity, delay, ease: 'easeInOut' }}
              className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)]"
            />
          ))}

          {/* Speech bubble tail */}
          <div
            className="absolute -bottom-2.5 left-7 w-5 h-5 rotate-45 rounded-[3px] border-r border-b border-indigo-200/65"
            style={{
              background: 'rgba(116, 104, 230, 0.36)',
              backdropFilter: 'blur(16px)',
            }}
          />
        </div>
      </motion.div>

      {/* 5 Floating Frosted-Glass Icon Tiles */}
      {ORBIT_TILES.map((item) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1, y: item.floatY }}
            transition={{
              opacity: { duration: 0.55, delay: item.delay },
              scale: { duration: 0.55, delay: item.delay },
              y: { duration: item.duration, repeat: Infinity, ease: 'easeInOut', delay: item.delay },
            }}
            whileHover={{ scale: 1.12 }}
            className={`group absolute z-20 ${item.position} cursor-default`}
          >
            <div
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border border-indigo-200/45 flex items-center justify-center backdrop-blur-xl transition-all duration-300 group-hover:border-indigo-100/90"
              style={{
                background:
                  'linear-gradient(145deg, rgba(165, 180, 252, 0.18) 0%, rgba(99, 102, 241, 0.1) 100%)',
                boxShadow:
                  '0 10px 30px rgba(7, 9, 24, 0.5), 0 0 22px rgba(139, 124, 255, 0.25), inset 0 1px 10px rgba(255, 255, 255, 0.22)',
              }}
            >
              <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-100 drop-shadow-[0_0_8px_rgba(196,181,253,0.75)]" />
            </div>

            {/* Subtle hover label */}
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-medium text-indigo-100 bg-[#0B0F1F]/90 border border-indigo-300/25 shadow-lg">
              {item.label}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
