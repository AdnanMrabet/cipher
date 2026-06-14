'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Hash, User } from 'lucide-react';
import type { Riddle, Guess, LeaderDraft } from '@/lib/contract';
import { fetchGuesses, fetchRiddle, submitGuess } from '@/lib/contract';
import type { WalletState } from '@/hooks/useWallet';
import { useTransaction } from '@/hooks/useTransaction';
import type { ToastApi } from './Toast';
import { shortAddress } from '@/lib/format';
import { ProximityGauge } from './ProximityGauge';
import { GuessLog } from './GuessLog';
import { GuessConsole } from './GuessConsole';
import { RevealAnswer } from './RevealAnswer';

interface RiddleCardProps {
  riddle: Riddle;
  wallet: WalletState;
  toasts: ToastApi;
  setBusy: (busy: boolean) => void;
  onConnect: () => void;
  onConfirmed: () => void;
}

// A redacted dossier: clue in the clear, answer behind a redaction bar until
// the cipher is cracked, a proximity gauge tracking the hottest read, and the
// recent attempt log.
export function RiddleCard({
  riddle,
  wallet,
  toasts,
  setBusy,
  onConnect,
  onConfirmed,
}: RiddleCardProps) {
  const { state: tx, run } = useTransaction();
  const [local, setLocal] = useState<Riddle>(riddle);
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [open, setOpen] = useState(false);
  const [loadingGuesses, setLoadingGuesses] = useState(false);
  const [revealAnimate, setRevealAnimate] = useState(false);
  const [liveHottest, setLiveHottest] = useState(0);

  useEffect(() => {
    // keep in sync with polled data unless we have richer local state
    setLocal((prev) => (riddle.attempts >= prev.attempts ? riddle : prev));
  }, [riddle]);

  const solved = local.status === 'SOLVED';

  const loadGuesses = useCallback(async () => {
    setLoadingGuesses(true);
    try {
      const g = await fetchGuesses(local.id, 0);
      setGuesses(g);
    } catch {
      /* surfaced via card state; keep prior list */
    } finally {
      setLoadingGuesses(false);
    }
  }, [local.id]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && guesses.length === 0) loadGuesses();
  };

  const onDraft = (draft: LeaderDraft | null) => {
    if (draft && typeof draft.proximity === 'number') {
      setLiveHottest((h) => Math.max(h, draft.proximity ?? 0));
    }
  };

  const handleGuess = (attempt: string) => {
    if (!wallet.address) return;
    setRevealAnimate(false);
    setLiveHottest(0);
    const toastId = toasts.push({
      kind: 'loading',
      title: 'Ruling in progress',
      body: 'The Cryptographer is weighing your guess under consensus.',
    });
    run({
      account: wallet.address,
      send: (client) => submitGuess(client, local.id, attempt),
      onBusy: setBusy,
      onConfirmed: async (_status, draft) => {
        onDraft(draft);
        try {
          const [r, g] = await Promise.all([fetchRiddle(local.id), fetchGuesses(local.id, 0)]);
          setLocal(r);
          setGuesses(g);
          setOpen(true);
          if (r.status === 'SOLVED') {
            setRevealAnimate(true);
            toasts.update(toastId, {
              kind: 'success',
              title: 'Cipher cracked',
              body: 'A true HIT. The sealed answer is now revealed.',
              hash: tx.hash ?? undefined,
            });
          } else {
            const latest = g[0];
            toasts.update(toastId, {
              kind: 'success',
              title: latest ? `Ruled ${latest.verdict}` : 'Guess recorded',
              body: latest
                ? `Proximity ${latest.proximity}. The answer stays sealed.`
                : 'The answer stays sealed.',
              hash: tx.hash ?? undefined,
            });
          }
        } catch {
          toasts.update(toastId, {
            kind: 'success',
            title: 'Guess recorded',
            body: 'Reloading the dossier.',
          });
        }
        onConfirmed();
      },
    });
  };

  // surface a failed ruling as a persistent, retryable toast
  useEffect(() => {
    if (tx.phase === 'error' && tx.error) {
      toasts.push({ kind: 'error', title: 'Ruling failed', body: tx.error });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tx.phase]);

  const gaugeValue = Math.max(local.hottest, liveHottest);
  const txActive = tx.phase !== 'idle' && tx.phase !== 'error' && tx.phase !== 'confirmed';

  return (
    <article className="panel relative overflow-hidden p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Hash size={13} className="text-faint" />
          <span className="font-mono text-xs text-muted">{local.id}</span>
        </div>
        <span
          className="tag"
          style={
            solved
              ? { color: 'var(--signal)', borderColor: 'var(--signal)' }
              : undefined
          }
        >
          {solved ? 'CRACKED' : 'OPEN'}
        </span>
      </div>

      <div className="mt-4">
        <span className="eyebrow">the clue</span>
        <p className="mt-1.5 text-lg leading-snug text-paper">{local.clue}</p>
      </div>

      <div className="mt-4">
        <span className="eyebrow">the answer</span>
        {solved ? (
          <div className="mt-1.5">
            <RevealAnswer answer={local.answer} solver={local.solver} animate={revealAnimate} />
          </div>
        ) : (
          <div className="mt-1.5">
            <span className="redact-block w-2/3" aria-label="Answer sealed until cracked" />
            <p className="mt-1.5 font-mono text-[0.62rem] text-faint">
              sealed on chain until a true HIT reads it
            </p>
          </div>
        )}
      </div>

      <div className="mt-5">
        <ProximityGauge value={gaugeValue} pending={txActive && gaugeValue === 0} />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 font-mono text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <User size={12} className="text-faint" />
          {shortAddress(local.setter)}
        </span>
        <span>
          {local.attempts} {local.attempts === 1 ? 'attempt' : 'attempts'} / {local.guesses_count} logged
        </span>
      </div>

      <div className="hairline my-4" />

      {!solved && (
        <div className="mb-4">
          <GuessConsole
            canGuess={!!wallet.address}
            busy={txActive}
            tx={tx}
            onConnect={onConnect}
            onGuess={handleGuess}
          />
        </div>
      )}

      <button
        type="button"
        onClick={toggle}
        className="flex w-full items-center justify-between font-mono text-xs uppercase tracking-[0.14em] text-muted hover:text-paper"
        aria-expanded={open}
        data-cursor="hot"
      >
        <span>Recent guesses ({local.guesses_count})</span>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {open && (
        <div className="mt-3">
          <GuessLog guesses={guesses} loading={loadingGuesses} />
        </div>
      )}
    </article>
  );
}
