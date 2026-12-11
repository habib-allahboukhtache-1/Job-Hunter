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