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
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_CONFIG}
      custom={delay}
      variants={variants}
    >
      {children}
    </motion.div>
  );
}
