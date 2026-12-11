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

  const handleMouseMove = (e) => {
    if (!magnetic || prefersReducedMotion || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
    mx.set(dx);
    my.set(dy);
  };

  const handleMouseLeave = () => {
    if (!magnetic) return;
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.button
      ref={btnRef}
      type={type}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={magnetic && !prefersReducedMotion ? { x: springX, y: springY } : undefined}
      whileHover={!prefersReducedMotion ? { y: -1.5 } : undefined}
      whileTap={!prefersReducedMotion ? { scale: 0.97 } : undefined}
      transition={SPRING_SNAPPY}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
