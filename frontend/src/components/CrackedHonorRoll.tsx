'use client';

import { Hash, Unlock, User } from 'lucide-react';
import type { Riddle } from '@/lib/contract';
import { shortAddress } from '@/lib/format';

interface CrackedHonorRollProps {
  riddles: Riddle[];
}

// A decrypted-records strip: every cipher that has been cracked, its clue, the
// answer read in the clear, and the solver who read it. A crafted empty note
// holds the space until the first HIT lands.
export function CrackedHonorRoll({ riddles }: CrackedHonorRollProps) {
  const solved = riddles.filter((r) => r.status === 'SOLVED');

  return (
    <section id="cracked" className="border-t border-[color:var(--line)] py-20 sm:py-28">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">decrypted records</p>
            <h2 className="font-display mt-3 text-[clamp(1.9rem,5vw,3.2rem)] leading-tight">
              the cracked
            </h2>
            <p className="mt-3 max-w-xl text-sm text-muted">
              Once a true HIT reads a sealed answer it stays in the clear forever. These are the
              ciphers that have already fallen, and the solvers who read them.
            </p>
          </div>
          <span className="font-mono text-xs text-faint">
            {solved.length} {solved.length === 1 ? 'record' : 'records'} unsealed
          </span>
        </div>

        {solved.length === 0 ? (
          <div className="panel relative mt-10 overflow-hidden p-10 text-center">
            <div className="scanlines" />
            <div className="relative">
              <p className="eyebrow">no records yet</p>
              <h3 className="font-display mt-3 text-2xl">every answer is still sealed</h3>
              <p className="mx-auto mt-3 max-w-md text-sm text-muted">
                Not one cipher has been cracked. The first solver to land a true HIT writes the
                opening line of this ledger.
              </p>
            </div>
          </div>
        ) : (
          <ul className="mt-10 flex flex-col">
            {solved.map((r, i) => (
              <li
                key={r.id}
                className={`grid grid-cols-1 gap-4 py-6 md:grid-cols-12 ${
                  i > 0 ? 'border-t border-[color:var(--line)]' : ''
                }`}
              >
                <div className="md:col-span-6">
                  <div className="flex items-center gap-2">
                    <Hash size={12} className="text-faint" />
                    <span className="font-mono text-xs text-muted">{r.id}</span>
                  </div>
                  <p className="mt-2 text-base leading-snug text-paper">{r.clue}</p>
                </div>

                <div className="md:col-span-4">
                  <span className="eyebrow text-[color:var(--signal)]">answer, in the clear</span>
                  <div className="mt-1.5 inline-flex items-center gap-2">
                    <Unlock size={13} className="text-[color:var(--signal)]" />
                    <span className="font-mono text-base text-paper">{r.answer}</span>
                  </div>
                </div>

                <div className="md:col-span-2 md:text-right">
                  <span className="eyebrow">read by</span>
                  <div className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-xs text-muted md:justify-end">
                    <User size={12} className="text-faint" />
                    {shortAddress(r.solver)}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
