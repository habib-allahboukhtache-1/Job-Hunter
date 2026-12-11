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
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-300"
      style={{ contain: 'strict', backgroundColor: 'var(--surface-page)' }}
    >
      <div ref={layerRef} className="absolute -inset-6 transition-transform duration-300 ease-out">
        {/* More present aurora radial blobs */}
        <div
          className="animate-blob-1 absolute -top-[20%] -left-[12%] h-[65vw] w-[65vw] max-h-[860px] max-w-[860px] rounded-full"
          style={{
            ...pauseStyle,
            background:
              'radial-gradient(circle at 45% 45%, rgba(18, 63, 48, 0.25) 0%, rgba(29, 122, 86, 0.09) 46%, transparent 72%)',
          }}
        />
        <div
          className="animate-blob-2 absolute top-[6%] -right-[14%] h-[60vw] w-[60vw] max-h-[780px] max-w-[780px] rounded-full"
          style={{
            ...pauseStyle,
            background:
              'radial-gradient(circle at 50% 50%, rgba(200, 102, 74, 0.24) 0%, rgba(200, 102, 74, 0.07) 48%, transparent 72%)',
          }}
        />
        <div
          className="animate-blob-3 absolute -bottom-[22%] left-[18%] h-[62vw] w-[62vw] max-h-[820px] max-w-[820px] rounded-full"
          style={{
            ...pauseStyle,
            background:
              'radial-gradient(circle at 50% 50%, rgba(217, 160, 91, 0.28) 0%, rgba(217, 160, 91, 0.08) 48%, transparent 72%)',
          }}
        />
      </div>

      {/* Faint Dotted Pattern fading out toward edges */}
      <div
        className="absolute inset-0 opacity-[0.26]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(18, 63, 48, 0.18) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          maskImage:
            'radial-gradient(ellipse 80% 70% at 50% 42%, #000 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 70% at 50% 42%, #000 35%, transparent 100%)',
        }}
      />
    </div>
  );
}
