import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { EASE_OUT_EXPO } from './motion';

/**
 * Reusable frosted glass card with cursor spotlight (--mx/--my via rAF),
 * optional 3D tilt, and hover lift.
 */
export default function GlassCard({
  children,
  className = '',
  variant = 'default',
  tilt3d = false,
  hoverLift = false,
  spotlight = true,
  ...props
}) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef(null);
  const rafRef = useRef(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [5, -5]), {
    stiffness: 180,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-5, 5]), {
    stiffness: 180,
    damping: 20,
  });

  const variantClasses = {
    default: 'glass',
    strong: 'glass-strong',
    dark: 'glass-dark text-white',
  };

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current) return;

    rafRef.current = requestAnimationFrame(() => {
      if (cardRef.current) {
        const rect = cardRef.current.getBoundingClientRect();
        const px = (clientX - rect.left) / rect.width;
        const py = (clientY - rect.top) / rect.height;
        if (spotlight) {
          cardRef.current.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          cardRef.current.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        }
        if (tilt3d) {
          x.set(px - 0.5);
          y.set(py - 0.5);
        }
      }
      rafRef.current = null;
    });
  };

  const handleMouseLeave = () => {
    if (tilt3d) {
      x.set(0);
      y.set(0);
    }
  };

  const style =
    tilt3d && !prefersReducedMotion
      ? { rotateX, rotateY, transformPerspective: 900 }
      : undefined;

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={style}
      whileHover={
        hoverLift && !prefersReducedMotion
          ? { y: -3, transition: { duration: 0.22, ease: EASE_OUT_EXPO } }
          : undefined
      }
      className={`relative rounded-[24px] transition-shadow duration-300 ${
        spotlight && !prefersReducedMotion ? 'spotlight-card' : ''
      } ${variantClasses[variant] || variantClasses.default} ${
        hoverLift ? 'hover:shadow-[0_22px_50px_-12px_rgba(18,63,48,0.18)]' : ''
      } ${className}`}
      {...props}
    >
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
