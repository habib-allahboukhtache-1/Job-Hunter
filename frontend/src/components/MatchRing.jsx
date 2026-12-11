import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { EASE_OUT_EXPO } from './motion';

/**
 * Animated circular match-score ring with tabular-nums count-up and score-tier color.
 * >= 90: forest/emerald green, 70-89: gold, < 70: terracotta
 */
export default function MatchRing({
  score = 0,
  size = 84,
  strokeWidth = 7.5,
  label = 'MATCH',
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-30px' });
  const clampedScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  const [displayScore, setDisplayScore] = useState(
    prefersReducedMotion ? clampedScore : 0
  );

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (circumference * clampedScore) / 100;

  useEffect(() => {
    if (prefersReducedMotion || !isInView) return;

    let frameId;
    const duration = 850;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplayScore(Math.round(eased * clampedScore));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [clampedScore, isInView, prefersReducedMotion]);

  const shownScore = prefersReducedMotion ? clampedScore : displayScore;

  const ringColor =
    clampedScore >= 90
      ? '#1D7A56'
      : clampedScore >= 70
        ? '#D9A05B'
        : '#C8664A';

  const scoreTextClass =
    size <= 64
      ? 'text-xs'
      : size <= 80
        ? 'text-sm md:text-base'
        : size <= 96
          ? 'text-base md:text-lg'
          : 'text-xl md:text-2xl';

  return (
    <div
      ref={ref}
      style={{ width: size, height: size }}
      className={`relative shrink-0 flex items-center justify-center ${className}`}
      aria-label={`${clampedScore}% Match`}
    >
      <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
          stroke="currentColor"
          className="text-brand-green/12 dark:text-white/12"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{
            strokeDashoffset: prefersReducedMotion ? targetOffset : circumference,
          }}
          animate={
            isInView || prefersReducedMotion
              ? { strokeDashoffset: targetOffset }
              : { strokeDashoffset: circumference }
          }
          transition={{ duration: 0.95, ease: EASE_OUT_EXPO }}
        />
      </svg>
      <div className="relative z-10 flex flex-col items-center justify-center leading-none px-1">
        <span className={`font-heading font-extrabold tabular-nums text-theme-primary ${scoreTextClass}`}>
          {shownScore}%
        </span>
        {label && (
          <span className="text-[8px] font-bold uppercase tracking-widest text-theme-secondary mt-0.5">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
