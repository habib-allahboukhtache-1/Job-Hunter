import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import { SPRING_SNAPPY } from './motion';

/**
 * Reusable glass/gradient button with press scale, shimmer sweep, and optional magnetic hover.
 */
export default function GlassButton({
  children,
  className = '',
  variant = 'primary',
  magnetic = false,
  type = 'button',
  ...props
}) {
  const prefersReducedMotion = useReducedMotion();
  const btnRef = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const springX = useSpring(mx, { stiffness: 200, damping: 18 });
  const springY = useSpring(my, { stiffness: 200, damping: 18 });

  const variants = {
    primary:
      'bg-gradient-to-br from-[#123F30] to-[#0D2E23] text-white border border-white/15 shadow-[0_10px_28px_-6px_rgba(18,63,48,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_14px_34px_-6px_rgba(18,63,48,0.55)] btn-shimmer',
    accent:
      'bg-gradient-to-br from-[#C8664A] to-[#B05237] text-white border border-white/20 shadow-[0_10px_26px_-6px_rgba(200,102,74,0.42),inset_0_1px_0_rgba(255,255,255,0.25)] hover:shadow-[0_14px_32px_-6px_rgba(200,102,74,0.52)] btn-shimmer',
    ghost:
      'glass-pill text-brand-text hover:bg-white/75 border border-white/70',
    danger:
      'bg-red-500/12 text-red-700 border border-red-300/60 backdrop-blur-md hover:bg-red-500/20',
  };
