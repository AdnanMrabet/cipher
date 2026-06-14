'use client';

import { useEffect, useState } from 'react';
import { Unlock } from 'lucide-react';
import { shortAddress } from '@/lib/format';

interface RevealAnswerProps {
  answer: string;
  solver: string;
  // When true, plays a decrypt scramble before settling on the answer.
  animate?: boolean;
}

const GLYPHS = '!<>-_\\/[]{}=+*^?#01ABCXYZ';

// A decrypt/reveal flourish for a cracked answer.
export function RevealAnswer({ answer, solver, animate = false }: RevealAnswerProps) {
  const [text, setText] = useState(animate ? '' : answer);

  useEffect(() => {
    if (!animate) {
      setText(answer);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setText(answer);
      return;
    }
    let frame = 0;
    const total = 18;
    const id = setInterval(() => {
      frame += 1;
      const revealed = Math.floor((frame / total) * answer.length);
      const out = answer
        .split('')
        .map((ch, i) => {
          if (i < revealed || ch === ' ') return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');
      setText(out);
      if (frame >= total) {
        setText(answer);
        clearInterval(id);
      }
    }, 55);
    return () => clearInterval(id);
  }, [answer, animate]);

  return (
    <div
      className={`relative overflow-hidden border border-[color:var(--signal)] bg-[rgba(57,255,20,0.05)] p-4 ${
        animate ? 'reveal-flicker' : ''
      }`}
    >
      <div className="scanlines" />
      <div className="relative flex items-center gap-2">
        <Unlock size={14} className="text-[color:var(--signal)]" />
        <span className="eyebrow text-[color:var(--signal)]">cipher cracked</span>
      </div>
      <p className="relative mt-2 font-mono text-lg text-paper" aria-live="polite">
        {text}
      </p>
      {solver && (
        <p className="relative mt-2 font-mono text-xs text-muted">
          read by {shortAddress(solver)}
        </p>
      )}
    </div>
  );
}
