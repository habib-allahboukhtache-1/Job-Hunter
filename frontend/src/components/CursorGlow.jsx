import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

/**
 * Subtle desktop-only radial glow that trails the pointer.
 * Deferred until browser idle and throttled with requestAnimationFrame.
 */
export default function CursorGlow() {
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const rafRef = useRef(null);

  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const springX = useSpring(mouseX, { stiffness: 160, damping: 24 });
  const springY = useSpring(mouseY, { stiffness: 160, damping: 24 });

  useEffect(() => {
    if (prefersReducedMotion) return;

    const init = () => {
      const media = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
      setEnabled(media.matches);
    };

    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(init, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(init, 500);
    return () => clearTimeout(timer);
  }, [prefersReducedMotion]);
