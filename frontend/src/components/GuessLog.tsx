'use client';

import type { Guess } from '@/lib/contract';
import { shortAddress, verdictStyle } from '@/lib/format';

interface GuessLogProps {
  guesses: Guess[];
  loading?: boolean;
}

function VerdictTag({ verdict }: { verdict: string }) {
  const s = verdictStyle(verdict);
  return (
    <span
      className="tag"
      style={{ color: s.color, borderColor: s.color, boxShadow: `0 0 10px ${s.glow}` }}
    >
      {s.label}
    </span>
  );
}

// Recent attempts, newest first, each tagged HIT, WARM, or COLD.
export function GuessLog({ guesses, loading }: GuessLogProps) {
  if (loading) {
    return (
      <p className="font-mono text-xs text-faint">Reading the attempt log...</p>
    );
  }
  if (guesses.length === 0) {
    return (
      <p className="font-mono text-xs text-faint">
        No one has tested this cipher yet. The trail is cold.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-2">
      {guesses.map((g) => (
        <li
          key={g.n}
          className="flex items-start justify-between gap-3 border border-[color:var(--line)] px-3 py-2.5"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <VerdictTag verdict={g.verdict} />
              <span className="truncate font-mono text-sm text-paper">{g.guess}</span>
            </div>
            {g.note && <p className="mt-1.5 text-xs text-muted">{g.note}</p>}
            <p className="mt-1 font-mono text-[0.65rem] text-faint">
              #{g.n} by {shortAddress(g.guesser)}
            </p>
          </div>
          <span className="shrink-0 font-mono text-xs text-muted">{g.proximity}</span>
        </li>
      ))}
    </ul>
  );
}
