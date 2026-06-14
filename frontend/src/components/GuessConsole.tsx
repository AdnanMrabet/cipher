'use client';

import { useState } from 'react';
import { Crosshair, Wallet } from 'lucide-react';
import type { TxState } from '@/hooks/useTransaction';
import { ConsensusTheater } from './ConsensusTheater';

const MIN_GUESS = 1;
const MAX_GUESS = 80;

interface GuessConsoleProps {
  canGuess: boolean;
  busy: boolean;
  tx: TxState | null;
  onConnect: () => void;
  onGuess: (attempt: string) => void;
}

// The solver's input. Validates, asks for a one-line confirmation that this is
// a paid Bradbury transaction, then surfaces the live consensus theater.
export function GuessConsole({ canGuess, busy, tx, onConnect, onGuess }: GuessConsoleProps) {
  const [attempt, setAttempt] = useState('');
  const [confirming, setConfirming] = useState(false);

  const trimmed = attempt.trim();
  const valid = trimmed.length >= MIN_GUESS && trimmed.length <= MAX_GUESS;
  const active = !!tx && tx.phase !== 'idle' && tx.phase !== 'error';

  if (active && tx) {
    return <ConsensusTheater tx={tx} />;
  }

  if (!canGuess) {
    return (
      <button type="button" onClick={onConnect} className="btn w-full" data-cursor="hot">
        <Wallet size={14} />
        Connect to test a guess
      </button>
    );
  }

  if (confirming) {
    return (
      <div className="border border-[color:var(--line)] p-4">
        <p className="text-sm text-paper">
          This submits a transaction on Bradbury Testnet. Network fees apply. Continue?
        </p>
        <p className="mt-2 font-mono text-xs text-faint">
          Guessing &ldquo;{trimmed}&rdquo;. The AI ruling can take one to five minutes.
        </p>
        <div className="mt-4 flex gap-2.5">
          <button
            type="button"
            className="btn btn-primary flex-1"
            disabled={busy}
            data-cursor="hot"
            onClick={() => {
              setConfirming(false);
              onGuess(trimmed);
              setAttempt('');
            }}
          >
            Submit guess
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            data-cursor="hot"
            onClick={() => setConfirming(false)}
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid && !busy) setConfirming(true);
      }}
    >
      <label className="eyebrow" htmlFor="guess-input">
        your read
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="guess-input"
          className="field"
          value={attempt}
          maxLength={MAX_GUESS}
          placeholder="name the sealed answer"
          onChange={(e) => setAttempt(e.target.value)}
          disabled={busy}
          autoComplete="off"
        />
        <button type="submit" className="btn btn-primary" disabled={!valid || busy} data-cursor="hot">
          <Crosshair size={14} />
          Guess
        </button>
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[0.62rem] text-faint">
        <span>{valid || trimmed.length === 0 ? 'untrusted input, judged on chain' : `need ${MIN_GUESS}-${MAX_GUESS} characters`}</span>
        <span>
          {trimmed.length}/{MAX_GUESS}
        </span>
      </div>
    </form>
  );
}
