'use client';

import { CONTRACT_ADDRESS, DOCS, EXPLORER, FAUCET } from '@/lib/contract';
import { formatInt } from '@/lib/format';
import { Copyable } from './Copyable';

interface StatFooterProps {
  riddles: number;
  solved: number;
}

// A stat-centric, centered footer: a large CRACKED vs SEALED counter as the
// centerpiece, with a thin row of links beneath.
export function StatFooter({ riddles, solved }: StatFooterProps) {
  const cracked = Math.max(0, solved);
  const sealed = Math.max(0, riddles - solved);

  return (
    <footer className="relative overflow-hidden border-t border-[color:var(--line)] py-20">
      <div className="datamosh opacity-30" />
      <div className="shell relative text-center">
        <p className="eyebrow">the ledger so far</p>

        <div className="mt-8 flex items-stretch justify-center gap-6 sm:gap-12">
          <div className="flex-1 text-right sm:flex-none">
            <div className="font-display text-[clamp(3rem,12vw,7rem)] leading-none text-[color:var(--signal)]">
              {formatInt(cracked)}
            </div>
            <div className="eyebrow mt-2">cracked</div>
          </div>

          <div
            className="self-center font-display text-[clamp(2rem,7vw,4rem)] text-faint"
            aria-hidden="true"
          >
            vs
          </div>

          <div className="flex-1 text-left sm:flex-none">
            <div className="font-display text-[clamp(3rem,12vw,7rem)] leading-none text-paper">
              {formatInt(sealed)}
            </div>
            <div className="eyebrow mt-2">still sealed</div>
          </div>
        </div>

        <p className="mt-8 font-mono text-xs text-muted">
          {formatInt(riddles)} riddles posed in total. The vault never forgets.
        </p>

        <div className="hairline mx-auto my-8 max-w-md" />

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-xs text-muted">
          <a href={EXPLORER} target="_blank" rel="noopener noreferrer" className="hover:text-paper" data-cursor="hot">
            Explorer
          </a>
          <a href={FAUCET} target="_blank" rel="noopener noreferrer" className="hover:text-paper" data-cursor="hot">
            Faucet
          </a>
          <a href={DOCS} target="_blank" rel="noopener noreferrer" className="hover:text-paper" data-cursor="hot">
            GenLayer docs
          </a>
          <Copyable value={CONTRACT_ADDRESS} label="Contract" />
        </div>

        <p className="mt-6 font-display text-sm text-faint">cipher</p>
      </div>
    </footer>
  );
}
