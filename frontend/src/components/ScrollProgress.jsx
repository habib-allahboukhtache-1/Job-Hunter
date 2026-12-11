import React from 'react';
import { motion, useScroll, useReducedMotion } from 'framer-motion';

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress, originX: 0 }}
      className="fixed top-0 left-0 right-0 h-[3px] z-[80] bg-gradient-to-r from-[#123F30] via-[#D9A05B] to-[#C8664A]"
    />
  );
}
