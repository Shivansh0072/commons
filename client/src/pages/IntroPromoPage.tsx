import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  EyeOff,
  Ghost,
  Heart,
  MessageCircle,
  MousePointer2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

/**
 * IntroPromoPage — Interactive Zelios / LangEase-inspired kinetic promo intro for NITH Commons.
 *
 * Route: /intro (public, shareable, screen-recordable!)
 * Features:
 * - 7 choreographed motion-graphics scenes (~22 seconds total loop)
 * - Uses your real blue-to-emerald C chat monogram logo (`/logo.jpg`)
 * - Play/Pause, Replay, timeline scrubber, Clean Mode (press `H` to hide UI for screen recording!)
 * - 16:9 (YouTube/LinkedIn/Website) & 9:16 (Instagram Reel/Status) preview switch
 */

const SCENES = [
  { id: 0, label: 'Hook', duration: 3000 },
  { id: 1, label: 'Identity', duration: 2900 },
  { id: 2, label: 'Showcase', duration: 3600 },
  { id: 3, label: 'Verify', duration: 3100 },
  { id: 4, label: 'Communities', duration: 3200 },
  { id: 5, label: 'Anonymous', duration: 2900 },
  { id: 6, label: 'Reveal', duration: 4200 },
];

const TOTAL_MS = SCENES.reduce((acc, s) => acc + s.duration, 0);
const snappy = [0.22, 1, 0.36, 1] as const;

export function IntroPromoPage() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [cleanMode, setCleanMode] = useState(false);
  const [vertical, setVertical] = useState(false);
  const [runKey, setRunKey] = useState(0);

  // Auto-advance scenes smoothly
  useEffect(() => {
    if (!playing) return;
    if (sceneIndex >= SCENES.length - 1) return;

    const timer = setTimeout(() => {
      setSceneIndex((idx) => Math.min(SCENES.length - 1, idx + 1));
    }, SCENES[sceneIndex].duration);

    return () => clearTimeout(timer);
  }, [sceneIndex, playing, runKey]);

  const handleReplay = useCallback(() => {
    setSceneIndex(0);
    setPlaying(true);
    setRunKey((k) => k + 1);
  }, []);

  // Keyboard shortcuts: Space (play/pause), R (replay), H (clean record mode)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key.toLowerCase() === 'r') {
        handleReplay();
      } else if (e.key.toLowerCase() === 'h') {
        setCleanMode((c) => !c);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleReplay]);

  const elapsedBefore = SCENES.slice(0, sceneIndex).reduce((a, s) => a + s.duration, 0);
  const progressPct = ((elapsedBefore + SCENES[sceneIndex].duration) / TOTAL_MS) * 100;

  return (
    <div className="min-h-screen w-full bg-[#ECEFF5] flex flex-col items-center justify-center p-0 sm:p-4 overflow-hidden select-none">
      {/* Stage Canvas (Full-bleed 16:9 or Vertical 9:16 Reel Frame) */}
      <div
        className={`relative bg-[#F9FBFF] text-[#111520] overflow-hidden flex items-center justify-center transition-all duration-500 ${
          vertical
            ? 'w-[360px] h-[640px] sm:w-[405px] sm:h-[720px] rounded-[36px] shadow-[0_24px_80px_rgba(15,23,42,0.22)] ring-1 ring-slate-200'
            : 'w-full h-screen sm:h-[min(86vh,720px)] sm:max-w-[1280px] sm:rounded-[30px] sm:shadow-[0_24px_80px_rgba(15,23,42,0.12)] sm:ring-1 sm:ring-slate-200/80'
        }`}
      >
        {/* Crisp ultra-subtle blue-teal ambient glow matching your logo */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(50% 42% at 20% 10%, rgba(37,99,235,0.08) 0%, transparent 65%), radial-gradient(46% 42% at 85% 90%, rgba(16,185,129,0.09) 0%, transparent 65%)',
          }}
        />

        {/* Subtle corner watermark matching the clean promo style */}
        <div className="absolute top-6 left-7 z-20 flex items-center gap-2 opacity-60">
          <img src="/logo.jpg" alt="" className="w-6 h-6 rounded-[7px] object-cover bg-white shadow-sm" />
          <span className="text-xs font-semibold tracking-tight text-slate-600">NITH Commons</span>
        </div>

        {/* Choreographed Scenes */}
        <AnimatePresence mode="wait">
          {sceneIndex === 0 && <SceneHook key={`s0-${runKey}`} />}
          {sceneIndex === 1 && <SceneIdentityCard key={`s1-${runKey}`} />}
          {sceneIndex === 2 && <SceneFloatingScreens key={`s2-${runKey}`} vertical={vertical} />}
          {sceneIndex === 3 && <SceneVerifyCounter key={`s3-${runKey}`} />}
          {sceneIndex === 4 && <SceneCommunities key={`s4-${runKey}`} />}
          {sceneIndex === 5 && <SceneAnonAction key={`s5-${runKey}`} />}
          {sceneIndex === 6 && <SceneFinalReveal key={`s6-${runKey}`} onReplay={handleReplay} />}
        </AnimatePresence>

        {/* Minimal thin progress rail inside bottom edge of stage */}
        {!cleanMode && (
          <div className="absolute bottom-0 inset-x-0 h-1 bg-slate-200/60">
            <motion.div
              className="h-full bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#10B981]"
              initial={{ width: `${(elapsedBefore / TOTAL_MS) * 100}%` }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: SCENES[sceneIndex].duration / 1000, ease: 'linear' }}
            />
          </div>
        )}

        {/* Restore UI pill when Clean Mode is active */}
        {cleanMode && (
          <button
            onClick={() => setCleanMode(false)}
            className="absolute top-5 right-5 z-30 opacity-0 hover:opacity-100 transition-opacity px-3 py-1 rounded-full bg-black/70 text-white text-[11px] font-medium"
          >
            Show Controls (H)
          </button>
        )}
      </div>

      {/* Interactive Control Dock (hidden in Clean Record Mode) */}
      {!cleanMode && (
        <div className="fixed sm:static bottom-4 z-40 mt-4 flex flex-wrap items-center justify-center gap-2 px-3 py-2 rounded-full bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-[0_10px_30px_rgba(15,23,42,0.1)] text-slate-700">
          <button
            onClick={() => (sceneIndex === SCENES.length - 1 ? handleReplay() : setPlaying((p) => !p))}
            className="w-8 h-8 rounded-full bg-[#111520] text-white flex items-center justify-center hover:bg-slate-800 transition-colors"
            title={playing ? 'Pause (Space)' : 'Play (Space)'}
          >
            {playing && sceneIndex < SCENES.length - 1 ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5 ml-0.5" />
            )}
          </button>

          <button
            onClick={handleReplay}
            className="p-2 rounded-full hover:bg-slate-100 transition-colors"
            title="Replay (R)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Scene dot jumps */}
          <div className="flex items-center gap-1.5 px-2">
            {SCENES.map((s, i) => (
              <button
                key={s.id}
                onClick={() => {
                  setSceneIndex(i);
                  setPlaying(true);
                }}
                title={s.label}
                className={`h-2 rounded-full transition-all ${
                  i === sceneIndex
                    ? 'w-6 bg-gradient-to-r from-[#2563EB] to-[#10B981]'
                    : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>

          <button
            onClick={() => setVertical((v) => !v)}
            className="px-3 py-1 rounded-full text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 transition-colors"
            title="Toggle 16:9 / 9:16 Reel view"
          >
            {vertical ? '9:16 Reel' : '16:9 Wide'}
          </button>

          <button
            onClick={() => setCleanMode(true)}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 transition-colors"
            title="Hide controls for clean screen recording (press H)"
          >
            <EyeOff className="w-3 h-3" /> Record
          </button>

          <Link
            to="/"
            className="inline-flex items-center gap-1 px-3.5 py-1 rounded-full text-[11px] font-semibold bg-gradient-to-r from-[#2563EB] to-[#10B981] text-white hover:opacity-90 transition-opacity"
          >
            Open App <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 1: Kinetic Word-Morph Hook ("Turn campus thoughts → Into Real Talk") */
/* -------------------------------------------------------------------------- */
function SceneHook() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t1 = setTimeout(() => setStep(1), 850);
    const t2 = setTimeout(() => setStep(2), 1650);
    const t3 = setTimeout(() => setStep(3), 2300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  return (
    <motion.div
      exit={{ opacity: 0, scale: 0.96, filter: 'blur(8px)' }}
      transition={{ duration: 0.35 }}
      className="relative z-10 text-center px-6"
    >
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.h1
            key="w0"
            initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -20, filter: 'blur(6px)' }}
            transition={{ duration: 0.36, ease: snappy }}
            className="text-4xl sm:text-7xl font-bold tracking-tight"
          >
            <span className="bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] bg-clip-text text-transparent">
              Verify
            </span>{' '}
            once.
          </motion.h1>
        )}
        {step === 1 && (
          <motion.h1
            key="w1"
            initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -20, filter: 'blur(6px)' }}
            transition={{ duration: 0.36, ease: snappy }}
            className="text-4xl sm:text-7xl font-bold tracking-tight"
          >
            <span className="bg-gradient-to-r from-[#0EA5E9] to-[#10B981] bg-clip-text text-transparent">
              Speak
            </span>{' '}
            freely.
          </motion.h1>
        )}
        {step === 2 && (
          <motion.h1
            key="w2"
            initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -20, filter: 'blur(6px)' }}
            transition={{ duration: 0.36, ease: snappy }}
            className="text-4xl sm:text-7xl font-bold tracking-tight"
          >
            <span className="bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#10B981] bg-clip-text text-transparent">
              Any
            </span>{' '}
            branch.
          </motion.h1>
        )}
        {step === 3 && (
          <motion.h1
            key="w3"
            initial={{ opacity: 0, scale: 0.9, filter: 'blur(6px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.4, ease: snappy }}
            className="text-4xl sm:text-7xl font-bold tracking-tight"
          >
            <span className="bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#10B981] bg-clip-text text-transparent">
              NIT Hamirpur.
            </span>
          </motion.h1>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 2: Tilted Floating Campus Folder / Identity Card + Cursor Click      */
/* -------------------------------------------------------------------------- */
function SceneIdentityCard() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.4 }}
      className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-14 px-6"
    >
      <motion.span
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: snappy }}
        className="text-3xl sm:text-5xl font-bold tracking-tight text-[#111520]"
      >
        Your identity
      </motion.span>

      <motion.div
        initial={{ opacity: 0, scale: 0.72, rotate: -14, y: 20 }}
        animate={{ opacity: 1, scale: 1, rotate: -6, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.12 }}
        className="relative"
      >
        <div className="w-40 h-36 sm:w-48 sm:h-44 rounded-[28px] bg-gradient-to-br from-[#2563EB] via-[#0EA5E9] to-[#10B981] p-4 shadow-[0_28px_60px_rgba(14,165,233,0.38)] flex flex-col justify-between text-white relative">
          {/* Layered miniature profile sheets peeking out */}
          <div className="absolute -top-5 left-5 right-5 h-10 rounded-t-2xl bg-white shadow-md border border-slate-100 -z-10 rotate-2" />
          <div className="absolute -top-8 left-8 right-8 h-10 rounded-t-2xl bg-sky-50 shadow-sm border border-sky-100 -z-20 -rotate-3" />

          <div className="w-10 h-10 rounded-2xl bg-white/95 p-1 shadow-sm">
            <img src="/logo.jpg" alt="" className="w-full h-full object-cover rounded-xl" />
          </div>
          <div>
            <p className="font-mono text-xs opacity-85">@quantumfox</p>
            <p className="font-bold text-base">Campus Profile</p>
          </div>
        </div>

        {/* Animated clicking cursor */}
        <motion.div
          initial={{ opacity: 0, x: 70, y: 60 }}
          animate={{ opacity: [0, 1, 1, 1], x: [70, 12, 12, 12], y: [60, 8, 8, 8], scale: [1, 1, 0.82, 1] }}
          transition={{ duration: 1.8, times: [0, 0.55, 0.72, 0.88], ease: snappy, delay: 0.35 }}
          className="absolute bottom-2 right-2 pointer-events-none"
        >
          <MousePointer2 className="w-8 h-8 text-[#111520] fill-white drop-shadow-xl" />
        </motion.div>
      </motion.div>

      <motion.span
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: snappy, delay: 0.22 }}
        className="text-3xl sm:text-5xl font-bold tracking-tight bg-gradient-to-r from-[#2563EB] to-[#10B981] bg-clip-text text-transparent"
      >
        Instantly
      </motion.span>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 3: 4 Angled Phone/App Mockups Framing Centered Kinetic Tagline       */
/* -------------------------------------------------------------------------- */
function SceneFloatingScreens({ vertical }: { vertical: boolean }) {
  const [labelStep, setLabelStep] = useState(0);
  useEffect(() => {
    const t1 = setTimeout(() => setLabelStep(1), 1150);
    const t2 = setTimeout(() => setLabelStep(2), 2300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const cards = [
    {
      pos: vertical ? 'top-6 -left-10 -rotate-12' : 'top-4 left-6 sm:left-16 -rotate-12',
      init: { x: -120, y: -80, opacity: 0 },
      title: 'Confessions',
      body: 'Rainy evenings near the auditorium hit different...',
      badge: 'Anonymous',
      color: 'from-[#2563EB] to-[#0EA5E9]',
    },
    {
      pos: vertical ? 'top-8 -right-10 rotate-12' : 'top-4 right-6 sm:right-16 rotate-12',
      init: { x: 120, y: -80, opacity: 0 },
      title: 'Placements',
      body: 'Honest 2nd year internship roadmap & tips',
      badge: '42 upvotes',
      color: 'from-[#0EA5E9] to-[#10B981]',
    },
    {
      pos: vertical ? 'bottom-8 -left-10 rotate-12' : 'bottom-4 left-6 sm:left-20 rotate-6',
      init: { x: -120, y: 80, opacity: 0 },
      title: 'Live Chat',
      body: 'Hey! Are you going to Nimbus tonight?',
      badge: 'Online',
      color: 'from-[#10B981] to-[#14B8A6]',
    },
    {
      pos: vertical ? 'bottom-8 -right-10 -rotate-12' : 'bottom-4 right-6 sm:right-20 -rotate-6',
      init: { x: 120, y: 80, opacity: 0 },
      title: 'Close Friends',
      body: 'Private label · only visible to you',
      badge: 'Private',
      color: 'from-[#2563EB] to-[#10B981]',
    },
  ];

  return (
    <motion.div
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.35 }}
      className="relative w-full h-full flex items-center justify-center"
    >
      {cards.map((c, i) => (
        <motion.div
          key={c.title}
          initial={c.init}
          animate={{ x: 0, y: 0, opacity: 1 }}
          transition={{ duration: 0.65, delay: i * 0.08, ease: snappy }}
          className={`absolute ${c.pos} w-44 sm:w-60 rounded-[22px] bg-white p-3.5 sm:p-4 shadow-[0_20px_50px_rgba(15,23,42,0.12)] border border-slate-200/80`}
        >
          <div className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white bg-gradient-to-r ${c.color} mb-2`}>
            {c.badge}
          </div>
          <p className="font-bold text-xs sm:text-sm text-[#111520]">{c.title}</p>
          <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{c.body}</p>
        </motion.div>
      ))}

      <div className="relative z-10 text-center px-6">
        <AnimatePresence mode="wait">
          {labelStep === 0 && (
            <motion.h2
              key="l0"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.32 }}
              className="text-3xl sm:text-5xl font-bold bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] bg-clip-text text-transparent"
            >
              Discussions.
            </motion.h2>
          )}
          {labelStep === 1 && (
            <motion.h2
              key="l1"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.32 }}
              className="text-2xl sm:text-5xl font-bold bg-gradient-to-r from-[#0EA5E9] to-[#10B981] bg-clip-text text-transparent"
            >
              Posts. Friends. Chat.
            </motion.h2>
          )}
          {labelStep === 2 && (
            <motion.h2
              key="l2"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="text-2xl sm:text-5xl font-bold text-[#111520]"
            >
              One Campus <span className="text-aurora">Network</span>
            </motion.h2>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 4: Glossy Progress Counter (0→100) + Verified Checkmark & Confetti   */
/* -------------------------------------------------------------------------- */
function SceneVerifyCounter() {
  const [pct, setPct] = useState(0);
  const done = pct >= 100;

  useEffect(() => {
    const start = performance.now();
    const dur = 1650;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setPct(Math.round(eased * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const confetti = [
    { x: -130, y: -90, r: -40, color: '#2563EB' },
    { x: 140, y: -80, r: 50, color: '#10B981' },
    { x: -160, y: 15, r: 25, color: '#0EA5E9' },
    { x: 155, y: 20, r: -35, color: '#38BDF8' },
    { x: -75, y: -125, r: 70, color: '#34D399' },
    { x: 85, y: -120, r: -65, color: '#3B82F6' },
    { x: -105, y: 85, r: -25, color: '#F59E0B' },
    { x: 110, y: 80, r: 45, color: '#0EA5E9' },
  ];

  return (
    <motion.div
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.35 }}
      className="relative z-10 w-full max-w-xl px-8 flex flex-col items-center justify-center"
    >
      <AnimatePresence mode="wait">
        {!done ? (
          <motion.div key="bar" exit={{ opacity: 0, scale: 0.95 }} className="w-full space-y-4">
            <div className="flex items-end justify-between">
              <span className="text-sm sm:text-base font-medium text-slate-500 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0EA5E9]" />
                Verifying <span className="font-mono text-[#111520]">@nith.ac.in</span>
              </span>
              <span className="text-3xl sm:text-5xl font-bold tabular-nums">
                <span className="text-aurora">{pct}</span>
                <span className="text-slate-300 text-2xl sm:text-3xl">/100</span>
              </span>
            </div>
            <div className="h-7 sm:h-9 w-full rounded-full bg-slate-100 border border-slate-200/80 overflow-hidden p-1 shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#10B981] shadow-[0_0_24px_rgba(14,165,233,0.45)] transition-all duration-75"
                style={{ width: `${pct}%` }}
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            className="relative flex flex-col items-center gap-4"
          >
            {confetti.map((c, i) => (
              <motion.span
                key={i}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
                animate={{ x: c.x, y: c.y, opacity: [1, 1, 0], scale: 1.1, rotate: c.r }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
                style={{ backgroundColor: c.color }}
                className="absolute w-3.5 h-2 rounded-sm"
              />
            ))}
            <p className="text-2xl sm:text-4xl font-bold text-aurora">Verified</p>
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-br from-white to-sky-50 border border-sky-200 shadow-[0_18px_50px_rgba(14,165,233,0.35)] flex items-center justify-center">
              <Check className="w-12 h-12 sm:w-14 sm:h-14 text-[#0EA5E9]" strokeWidth={2.5} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 5: Sliding Strip of Campus Community Cards                           */
/* -------------------------------------------------------------------------- */
function SceneCommunities() {
  const communities = [
    { name: 'Confessions', icon: Ghost, color: 'from-[#2563EB] to-[#6366F1]', count: 'Anonymous' },
    { name: 'Placements', icon: Sparkles, color: 'from-[#0EA5E9] to-[#10B981]', count: 'Roadmaps' },
    { name: 'Hostel Life', icon: MessageCircle, color: 'from-[#10B981] to-[#14B8A6]', count: 'Late-night' },
    { name: 'Friendships', icon: Heart, color: 'from-[#0284C7] to-[#2563EB]', count: 'Private labels' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.4 }}
      className="relative z-10 w-full flex flex-col items-center gap-8 px-6"
    >
      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: snappy }}
        className="text-2xl sm:text-5xl font-bold tracking-tight text-center"
      >
        Explore every <span className="text-aurora">corner of campus</span>
      </motion.h2>

      <div className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-4 max-w-4xl">
        {communities.map((c, i) => (
          <motion.div
            key={c.name}
            initial={{ opacity: 0, x: 50, rotate: 4 }}
            animate={{ opacity: 1, x: 0, rotate: i % 2 === 0 ? -2 : 2 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22, delay: i * 0.12 }}
            className={`w-36 sm:w-44 rounded-3xl bg-white p-4 shadow-[0_18px_40px_rgba(15,23,42,0.09)] border border-slate-200/80 ${
              i === 1 ? 'ring-2 ring-[#0EA5E9] shadow-[0_20px_50px_rgba(14,165,233,0.28)] scale-105' : ''
            }`}
          >
            <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${c.color} text-white flex items-center justify-center mb-3 shadow-md`}>
              <c.icon className="w-5 h-5" />
            </div>
            <p className="font-bold text-sm text-[#111520]">{c.name}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{c.count}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 6: Clean Pill Action Button + Cursor Click Morph                     */
/* -------------------------------------------------------------------------- */
function SceneAnonAction() {
  const [clicked, setClicked] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setClicked(true), 1250);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.08, filter: 'blur(8px)' }}
      transition={{ duration: 0.4, ease: snappy }}
      className="relative z-10 w-full max-w-lg px-6 flex flex-col items-center gap-6"
    >
      <div className="w-full rounded-3xl bg-white p-5 sm:p-6 shadow-[0_20px_50px_rgba(15,23,42,0.1)] border border-slate-200 flex items-center justify-between gap-4 relative">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-[#0284C7]" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm truncate">Evening chai near OAT?</p>
            <p className="text-[11px] text-slate-400">Anonymous NITHian · Campus</p>
          </div>
        </div>

        <motion.div
          animate={{ scale: clicked ? 0.95 : 1 }}
          className={`shrink-0 px-4 py-2.5 rounded-full text-xs font-bold text-white transition-all duration-300 shadow-lg ${
            clicked
              ? 'bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#10B981] shadow-[0_8px_24px_rgba(14,165,233,0.45)]'
              : 'bg-[#111520]'
          }`}
        >
          {clicked ? 'Published ✓' : 'Post Live'}
        </motion.div>

        <motion.div
          initial={{ x: 60, y: 60, opacity: 0 }}
          animate={{ x: 0, y: 0, opacity: 1, scale: clicked ? 0.85 : 1 }}
          transition={{ duration: 0.9, ease: snappy }}
          className="absolute right-8 -bottom-3 pointer-events-none"
        >
          <MousePointer2 className="w-7 h-7 text-[#111520] fill-white drop-shadow-lg" />
        </motion.div>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene 7: Signature Finale — Tagline Morph → Real C Logo Lockup             */
/* -------------------------------------------------------------------------- */
function SceneFinalReveal({ onReplay }: { onReplay: () => void }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setPhase(1), 1650);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="relative z-10 flex flex-col items-center justify-center text-center px-6"
    >
      <AnimatePresence mode="wait">
        {phase === 0 ? (
          <motion.h2
            key="tagline"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, filter: 'blur(6px)' }}
            transition={{ duration: 0.4, ease: snappy }}
            className="text-3xl sm:text-6xl font-bold tracking-tight"
          >
            <span className="bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] bg-clip-text text-transparent">
              Discuss.
            </span>{' '}
            <span className="bg-gradient-to-r from-[#0EA5E9] to-[#10B981] bg-clip-text text-transparent">
              Connect.
            </span>{' '}
            <span className="text-[#111520]">Belong.</span>
          </motion.h2>
        ) : (
          <motion.div
            key="brand"
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="flex flex-col items-center gap-6"
          >
            <div className="flex items-center gap-4 sm:gap-5">
              <img
                src="/logo.jpg"
                alt="NITH Commons Logo"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-[22%] object-cover bg-white shadow-[0_14px_38px_rgba(14,165,233,0.28)] ring-1 ring-slate-200"
              />
              <span className="text-4xl sm:text-6xl font-bold tracking-tight text-[#111520]">
                NITH Commons
              </span>
            </div>

            <p className="text-sm sm:text-base font-medium text-slate-500 font-mono">
              exclusively for @nith.ac.in
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#10B981] text-white text-sm font-semibold shadow-[0_10px_28px_rgba(14,165,233,0.38)] hover:scale-[1.03] transition-transform"
              >
                Join NITH Commons <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={onReplay}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                <RotateCcw className="w-4 h-4" /> Replay
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
