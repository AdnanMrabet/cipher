'use client';

import { ArrowDown, Radio, Lock, Unlock } from 'lucide-react';
import { formatInt } from '@/lib/format';

interface GlitchHeroProps {
  open: number;
  cracked: number;
  loading: boolean;
  onPrimary: () => void;
}

// Full-viewport hero: a glitched headline over a datamosh band, redaction bars,
// a subhead, the primary CTA, and live status chips.
export function GlitchHero({ open, cracked, loading, onPrimary }: GlitchHeroProps) {
  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100vh-104px)] items-center overflow-hidden py-20"
    >
      <div className="datamosh" />
      <div className="shell relative">
        <p className="eyebrow">a deduction race on genlayer bradbury</p>

        <h1 className="font-display mt-5 text-[clamp(2.6rem,9vw,6.4rem)] leading-[0.95]">
          <span className="glitch" data-text="crack">
            crack
          </span>{' '}
          <span className="text-[color:var(--signal)]">the</span>
          <br />
          <span className="glitch" data-text="sealed answer">
            sealed answer
          </span>
        </h1>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="redact-block w-40" aria-hidden="true" />
          <span className="redact-block w-24" aria-hidden="true" />
          <span className="redact-block w-32" aria-hidden="true" />
        </div>

        <p className="mt-7 max-w-xl text-base text-muted sm:text-lg">
          A setter buries an answer behind a public clue. Solvers race to read it. An on-chain AI
          Cryptographer rules every guess HIT, WARM, or COLD under validator consensus. The first
          true HIT cracks the cipher and crowns the solver.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <button type="button" onClick={onPrimary} className="btn btn-primary" data-cursor="hot">
            Crack a riddle
            <ArrowDown size={15} />
          </button>
          <a href="#how" className="btn" data-cursor="hot">
            How the vault works
          </a>
        </div>

        <div className="mt-10 flex flex-wrap gap-2.5" aria-live="polite">
          <span className="chip">
            <Radio size={13} className="text-[color:var(--signal)]" />
            Bradbury Testnet
          </span>
          <span className="chip">
            <Lock size={13} className="text-muted" />
            {loading ? '...' : formatInt(Math.max(0, open))} open
          </span>
          <span className="chip">
            <Unlock size={13} className="text-[color:var(--signal)]" />
            {loading ? '...' : formatInt(cracked)} cracked
          </span>
        </div>
      </div>
    </section>
  );
}
