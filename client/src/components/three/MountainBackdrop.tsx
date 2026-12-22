import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * MountainBackdrop — Minimalistic, classy animated Himalayan twilight horizon.
 *
 * Combines:
 * - Soft deep-indigo twilight sky gradient (inspired by Dhauladhar blue hour)
 * - Ultra-subtle animated SVG grain texture for a rich, photographic feel
 * - Lightweight twinkling canvas starfield (pauses when tab is hidden)
 * - Three layered misty mountain ridges with gentle slow parallax breathing
 */
export function MountainBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const starCount = 90;
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight * 0.62,
      r: Math.random() * 1.2 + 0.35,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.9,
      tint: Math.random() > 0.65 ? '#C4B5FD' : Math.random() > 0.5 ? '#A5F3FC' : '#F8FAFC',
    }));

    const draw = (t: number) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const s of stars) {
        const twinkle = prefersReduced
          ? 0.45
          : 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.0012 * s.speed + s.phase));
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(rafId);
      else if (!prefersReduced) rafId = requestAnimationFrame(draw);
    };
    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #050711 0%, #090D24 38%, #15193B 64%, #2E2859 80%, #121528 100%)',
      }}
      aria-hidden="true"
    >
      {/* Subtle twinkling stars */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-75" />

      {/* Soft horizon aurora glow behind the distant snow ridge */}
      <motion.div
        animate={{ opacity: [0.45, 0.7, 0.45], scale: [1, 1.06, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-[18%] left-1/2 -translate-x-1/2 w-[900px] max-w-[140vw] h-[340px] rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(139, 124, 255, 0.34) 0%, rgba(99, 102, 241, 0.14) 45%, transparent 72%)',
        }}
      />

      {/* Film-grain texture for rich tactile depth */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.06] mix-blend-overlay">
        <filter id="nith-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#nith-grain)" />
      </svg>

      {/* Layer 1: Distant snow-dusted Dhauladhar ridge */}
      <motion.svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-[8%] left-0 w-full h-[38vh] min-h-[240px]"
      >
        <defs>
          <linearGradient id="ridge-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6B66A8" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#2A2B57" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#0D1022" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="snow-rim" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#A5B4FC" stopOpacity="0.05" />
            <stop offset="35%" stopColor="#E0E7FF" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#C4B5FD" stopOpacity="0.55" />
            <stop offset="85%" stopColor="#93C5FD" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#818CF8" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path
          d="M0,310 L110,270 L185,288 L290,210 L370,235 L465,155 L540,185 L625,120 L705,165 L780,108 L860,152 L935,130 L1035,195 L1120,175 L1220,230 L1320,205 L1440,260 L1440,420 L0,420 Z"
          fill="url(#ridge-far)"
        />
        <path
          d="M290,210 L370,235 L465,155 L540,185 L625,120 L705,165 L780,108 L860,152 L935,130 L1035,195 L1120,175 L1220,230"
          fill="none"
          stroke="url(#snow-rim)"
          strokeWidth="1.5"
        />
      </motion.svg>

      {/* Breathing valley mist */}
      <motion.div
        animate={{ x: ['-2%', '2%', '-2%'], opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-[10%] -left-[10%] w-[120%] h-40 blur-[55px]"
        style={{
          background:
            'radial-gradient(ellipse 60% 100% at 50% 60%, rgba(167, 139, 250, 0.24) 0%, rgba(129, 140, 248, 0.08) 55%, transparent 80%)',
        }}
      />

      {/* Layer 2: Soft rolling mid-hill ridge */}
      <motion.svg
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        animate={{ y: [0, 3, 0] }}
        transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-0 left-0 w-full h-[30vh] min-h-[190px]"
      >
        <defs>
          <linearGradient id="ridge-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D2040" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#070914" stopOpacity="1" />
          </linearGradient>
        </defs>
        <path
          d="M0,210 C180,155 300,220 490,145 C650,82 810,165 980,118 C1160,68 1300,155 1440,125 L1440,360 L0,360 Z"
          fill="url(#ridge-mid)"
        />
      </motion.svg>

      {/* Layer 3: Deep foreground obsidian ridge */}
      <svg
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full h-[16vh] min-h-[110px]"
      >
        <defs>
          <linearGradient id="ridge-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0A0D1C" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#05070E" stopOpacity="1" />
          </linearGradient>
        </defs>
        <path
          d="M0,130 C220,75 430,155 680,105 C920,58 1190,140 1440,88 L1440,240 L0,240 Z"
          fill="url(#ridge-front)"
        />
      </svg>

      {/* Subtle bottom vignette so text & cards stay ultra-readable */}
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05070E] to-transparent" />
    </div>
  );
}
