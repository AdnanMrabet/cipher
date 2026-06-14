'use client';

import { useEffect, useRef, useState } from 'react';

// A scanner crosshair cursor that latches onto interactive targets.
// Disabled on touch devices and under prefers-reduced-motion (handled in CSS),
// and gated here by a pointer-fine media query.
export function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [hot, setHot] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    setEnabled(true);
    document.body.classList.add('cursor-host');

    let raf = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;

    const move = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      setHidden(false);
      if (!raf) {
        raf = requestAnimationFrame(() => {
          if (ref.current) ref.current.style.transform = `translate(${x}px, ${y}px)`;
          raf = 0;
        });
      }
      const el = e.target as HTMLElement | null;
      const interactive = !!el?.closest(
        'a, button, input, textarea, [role="button"], [data-cursor="hot"]',
      );
      setHot(interactive);
    };

    const leave = () => setHidden(true);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseout', leave);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseout', leave);
      document.body.classList.remove('cursor-host');
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`cursor-layer${hot ? ' hot' : ''}${hidden ? ' hidden' : ''}`}
    >
      <span className="cursor-ring" />
      <span className="cursor-cross-h" />
      <span className="cursor-cross-v" />
      <span className="cursor-dot" />
    </div>
  );
}
