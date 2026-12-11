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