import React from 'react';
import { motion } from 'framer-motion';

export const smoothEase = [0.22, 1, 0.36, 1] as const;

/**
 * SpotlightCard — Pointer-tracking frosted glass card with gentle spring lift.
 */
export function SpotlightCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      onPointerMove={handleMove}
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className={`card-hover spotlight-card ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * FadeUp — Crisp entrance reveal for hero text, sections, and feed cards.
 */
export function FadeUp({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: smoothEase }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
