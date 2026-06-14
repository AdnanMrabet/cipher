'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Hash, Lock, Unlock, User } from 'lucide-react';
import type { Riddle, Guess, LeaderDraft } from '@/lib/contract';
import { fetchGuesses, fetchRiddle, submitGuess } from '@/lib/contract';
import type { WalletState } from '@/hooks/useWallet';
import { useTransaction } from '@/hooks/useTransaction';
import type { ToastApi } from './Toast';
import { formatInt, shortAddress } from '@/lib/format';
import { ProximityGauge } from './ProximityGauge';
import { GuessLog } from './GuessLog';
import { GuessConsole } from './GuessConsole';
import { RevealAnswer } from './RevealAnswer';

interface FeaturedCaseProps {
  riddle: Riddle | null;
  open: number;
  cracked: number;
  loading: boolean;
  wallet: WalletState;
  toasts: ToastApi;
  setBusy: (busy: boolean) => void;
  onConnect: () => void;
  onConfirmed: () => void;
  onPose: () => void;
  canPose: boolean;
}

// The page opens straight on live data: the hottest still-open cipher is
// promoted into a single oversized dossier with its decryption console wired in
// right here, flanked by the live open / cracked counts. No tall marketing hero.
export function FeaturedCase(props: FeaturedCaseProps) {
  const { riddle, open, cracked, loading, onPose, canPose } = props;

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[color:var(--line)] py-14 sm:py-20"
    >
      <div className="datamosh opacity-40" />
      <div className="shell relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">case file // priority read</p>
            <h1 className="font-display mt-3 text-[clamp(1.8rem,5vw,3rem)] leading-[1.02]">
              the hottest cipher on the floor
            </h1>
          </div>
          <div className="flex items-stretch gap-3" aria-live="polite">
            <div className="panel px-5 py-3 text-center">
              <div className="flex items-center justify-center gap-1.5 font-display text-2xl text-paper">
                <Lock size={15} className="text-muted" />
                {loading ? '...' : formatInt(Math.max(0, open))}
              </div>
              <div className="eyebrow mt-1">open</div>
            </div>
            <div className="panel px-5 py-3 text-center">
              <div className="flex items-center justify-center gap-1.5 font-display text-2xl text-[color:var(--signal)]">
                <Unlock size={15} />
                {loading ? '...' : formatInt(cracked)}
              </div>
              <div className="eyebrow mt-1">cracked</div>
            </div>
          </div>
        </div>

        <div className="mt-9">
          {loading ? (
            <FeaturedSkeleton />
          ) : riddle ? (
            <FeaturedDossier key={riddle.id} {...props} riddle={riddle} />
          ) : (
            <PosePrompt onPose={onPose} canPose={canPose} hasSolved={cracked > 0} />
          )}
        </div>
      </div>
    </section>
  );
}

function FeaturedSkeleton() {
  return (
    <div className="panel p-6">
      <div className="skeleton h-4 w-24" />
      <div className="skeleton mt-4 h-7 w-3/4" />
      <div className="skeleton mt-6 h-6 w-2/3" />
      <div className="skeleton mt-8 h-2 w-full" />
      <div className="skeleton mt-6 h-11 w-full" />
    </div>
  );
}

// Compact console shown when the vault holds no open cipher to feature.
function PosePrompt({
  onPose,
  canPose,
  hasSolved,
}: {
  onPose: () => void;
  canPose: boolean;
  hasSolved: boolean;
}) {
  return (
    <div className="panel relative overflow-hidden p-7 sm:p-9">
      <div className="scanlines" />
      <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="eyebrow text-[color:var(--signal)]">
            {hasSolved ? 'every cipher cracked' : 'vault empty'}
          </p>
          <h2 className="font-display mt-2 text-2xl">
            {hasSolved ? 'the floor is clear, seal the next one' : 'no riddle sealed yet'}
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted">
            Bury an answer behind a public clue and dare the network to read what is redacted. A
            plain on-chain write, ruled later under consensus.
          </p>
        </div>
        <button type="button" onClick={onPose} className="btn btn-primary shrink-0" data-cursor="hot">
          {canPose ? 'Seal a riddle' : 'Connect to seal a riddle'}
        </button>
      </div>
    </div>
  );
}

// The oversized featured dossier. Mirrors RiddleCard's proven guess flow (reads
// on confirm, leader draft peek, decrypt reveal on HIT) in a two-column layout.
function FeaturedDossier({
  riddle,
  wallet,
  toasts,
  setBusy,
  onConnect,
  onConfirmed,
}: FeaturedCaseProps & { riddle: Riddle }) {
  const { state: tx, run } = useTransaction();
  const [local, setLocal] = useState<Riddle>(riddle);
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [logOpen, setLogOpen] = useState(false);
  const [loadingGuesses, setLoadingGuesses] = useState(false);
  const [revealAnimate, setRevealAnimate] = useState(false);
  const [liveHottest, setLiveHottest] = useState(0);

  useEffect(() => {
    setLocal((prev) => (riddle.attempts >= prev.attempts ? riddle : prev));
  }, [riddle]);

  const solved = local.status === 'SOLVED';

  const loadGuesses = useCallback(async () => {
    setLoadingGuesses(true);
    try {
      const g = await fetchGuesses(local.id, 0);
      setGuesses(g);
    } catch {
      /* keep prior list */
    } finally {
      setLoadingGuesses(false);
    }
  }, [local.id]);

  const toggleLog = () => {
    const next = !logOpen;
    setLogOpen(next);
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
          setLogOpen(true);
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

  useEffect(() => {
    if (tx.phase === 'error' && tx.error) {
      toasts.push({ kind: 'error', title: 'Ruling failed', body: tx.error });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tx.phase]);

  const gaugeValue = Math.max(local.hottest, liveHottest);
  const txActive = tx.phase !== 'idle' && tx.phase !== 'error' && tx.phase !== 'confirmed';

  return (
    <article className="panel relative overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* left: the redacted dossier itself */}
        <div className="border-b border-[color:var(--line)] p-6 sm:p-8 lg:col-span-7 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Hash size={13} className="text-faint" />
              <span className="font-mono text-xs text-muted">{local.id}</span>
            </div>
            <span
              className="tag"
              style={solved ? { color: 'var(--signal)', borderColor: 'var(--signal)' } : undefined}
            >
              {solved ? 'CRACKED' : 'OPEN'}
            </span>
          </div>

          <div className="mt-5">
            <span className="eyebrow">the clue</span>
            <p className="mt-2 text-[clamp(1.25rem,2.4vw,1.7rem)] leading-snug text-paper">
              {local.clue}
            </p>
          </div>

          <div className="mt-6">
            <span className="eyebrow">the answer</span>
            {solved ? (
              <div className="mt-2">
                <RevealAnswer answer={local.answer} solver={local.solver} animate={revealAnimate} />
              </div>
            ) : (
              <div className="mt-2">
                <span className="redact-block h-7 w-3/4" aria-label="Answer sealed until cracked" />
                <p className="mt-2 font-mono text-[0.62rem] text-faint">
                  sealed on chain until a true HIT reads it
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 font-mono text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <User size={12} className="text-faint" />
              {shortAddress(local.setter)}
            </span>
            <span>
              {local.attempts} {local.attempts === 1 ? 'attempt' : 'attempts'} /{' '}
              {local.guesses_count} logged
            </span>
          </div>
        </div>

        {/* right: gauge + decryption console attached right here */}
        <div className="p-6 sm:p-8 lg:col-span-5">
          <ProximityGauge value={gaugeValue} pending={txActive && gaugeValue === 0} />

          {!solved && (
            <div className="mt-6">
              <GuessConsole
                canGuess={!!wallet.address}
                busy={txActive}
                tx={tx}
                onConnect={onConnect}
                onGuess={handleGuess}
              />
            </div>
          )}

          <div className="hairline my-5" />

          <button
            type="button"
            onClick={toggleLog}
            className="flex w-full items-center justify-between font-mono text-xs uppercase tracking-[0.14em] text-muted hover:text-paper"
            aria-expanded={logOpen}
            data-cursor="hot"
          >
            <span>Recent guesses ({local.guesses_count})</span>
            {logOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {logOpen && (
            <div className="mt-3">
              <GuessLog guesses={guesses} loading={loadingGuesses} />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
