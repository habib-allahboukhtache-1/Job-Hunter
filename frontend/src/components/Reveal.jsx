import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { fadeUp, VIEWPORT_CONFIG } from './motion';

/**
 * Scroll-triggered reveal wrapper respecting prefers-reduced-motion.
 */
export default function Reveal({
  children,
  className = '',
  delay = 0,
  variants = fadeUp,
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;