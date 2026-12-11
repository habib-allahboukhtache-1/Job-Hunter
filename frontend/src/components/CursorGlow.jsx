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

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e) => {
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        mouseX.set(e.clientX - 200);
        mouseY.set(e.clientY - 200);
        rafRef.current = null;
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled || prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-0 h-[400px] w-[400px] rounded-full opacity-40"
      style={{
        x: springX,
        y: springY,
        background:
          'radial-gradient(circle, rgba(217, 160, 91, 0.22) 0%, rgba(18, 63, 48, 0.10) 45%, transparent 72%)',
      }}
    />
  );
}
