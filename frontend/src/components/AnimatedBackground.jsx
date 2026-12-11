import React, { useEffect, useRef, useState } from 'react';

/**
 * Lightweight living aurora mesh-gradient background with subtle desktop parallax.
 * Uses soft radial gradients (zero blur filter cost) and pauses when tab is hidden.
 */
export default function AnimatedBackground() {
  const [paused, setPaused] = useState(false);
  const layerRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer =
      window.matchMedia && window.matchMedia('(pointer: fine) and (min-width: 1024px)').matches;
    if (prefersReduced || !isFinePointer) return;

    const onMove = (e) => {
      if (rafRef.current) return;
      const cx = e.clientX / window.innerWidth - 0.5;
      const cy = e.clientY / window.innerHeight - 0.5;
      rafRef.current = requestAnimationFrame(() => {
        if (layerRef.current) {
          layerRef.current.style.transform = `translate3d(${(cx * -18).toFixed(1)}px, ${(cy * -18).toFixed(1)}px, 0)`;
        }
        rafRef.current = null;
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const pauseStyle = paused ? { animationPlayState: 'paused' } : undefined;

  return (
    <div
      aria-hidden="true"