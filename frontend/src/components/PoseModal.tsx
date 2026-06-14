'use client';

import { useEffect, useState } from 'react';
import { X, Lock } from 'lucide-react';
import type { WalletState } from '@/hooks/useWallet';
import { useTransaction } from '@/hooks/useTransaction';
import { poseRiddle } from '@/lib/contract';
import type { ToastApi } from './Toast';
import { ConsensusTheater } from './ConsensusTheater';

const MIN_CLUE = 6;
const MAX_CLUE = 200;
const MIN_ANSWER = 1;
const MAX_ANSWER = 60;

interface PoseModalProps {
  open: boolean;
  wallet: WalletState;
  toasts: ToastApi;
  setBusy: (busy: boolean) => void;
  onClose: () => void;
  onConnect: () => void;
  onConfirmed: () => void;
}

// Seal a riddle: a public clue plus a sealed answer. A deterministic write, but
// still a Bradbury transaction, so it carries the same fee confirmation.
export function PoseModal({
  open,
  wallet,
  toasts,
  setBusy,
  onClose,
  onConnect,
  onConfirmed,
}: PoseModalProps) {
  const { state: tx, run, reset } = useTransaction();
  const [clue, setClue] = useState('');
  const [answer, setAnswer] = useState('');
  const [confirming, setConfirming] = useState(false);

  const clueLen = clue.trim().length;
  const ansLen = answer.trim().length;
  const clueValid = clueLen >= MIN_CLUE && clueLen <= MAX_CLUE;
  const ansValid = ansLen >= MIN_ANSWER && ansLen <= MAX_ANSWER;
  const valid = clueValid && ansValid;
  const busyActive = tx.phase !== 'idle' && tx.phase !== 'error' && tx.phase !== 'confirmed';
  const done = tx.phase === 'confirmed';

  // All hooks must run on every render, before any early return, so the hook
  // order stays stable whether the modal is open or closed.
  useEffect(() => {
    if (open) return;
    // reset on close
    setClue('');
    setAnswer('');
    setConfirming(false);
    reset();
  }, [open, reset]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busyActive && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose, tx.phase, busyActive]);

  useEffect(() => {
    if (tx.phase === 'error' && tx.error) {
      toasts.push({ kind: 'error', title: 'Could not seal', body: tx.error });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tx.phase]);

  if (!open) return null;

  const submit = () => {
    if (!wallet.address) return;
    const toastId = toasts.push({
      kind: 'loading',
      title: 'Sealing the riddle',
      body: 'Burying the answer behind your clue on Bradbury.',
    });
    run({
      account: wallet.address,
      send: (client) => poseRiddle(client, clue.trim(), answer.trim()),
      onBusy: setBusy,
      onConfirmed: () => {
        toasts.update(toastId, {
          kind: 'success',
          title: 'Riddle sealed',
          body: 'Your cipher is live. Let the network try to read it.',
          hash: tx.hash ?? undefined,
        });
        onConfirmed();
      },
    });
  };

  return (
    <div
      className="modal-scrim"
      role="dialog"
      aria-modal="true"
      aria-label="Pose a riddle"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busyActive) onClose();
      }}
    >
      <div className="modal-card">
        <div className="hairline flex items-center justify-between p-5">
          <div className="flex items-center gap-2">
            <Lock size={16} className="text-[color:var(--signal)]" />
            <h2 className="font-display text-xl">seal a riddle</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busyActive}
            aria-label="Close"
            className="text-faint hover:text-paper disabled:opacity-40"
            data-cursor="hot"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          {busyActive || done ? (
            <div>
              {busyActive ? (
                <ConsensusTheater tx={tx} />
              ) : (
                <div className="border border-[color:var(--signal)] bg-[rgba(57,255,20,0.05)] p-4">
                  <span className="eyebrow text-[color:var(--signal)]">sealed</span>
                  <p className="mt-2 text-sm text-paper">
                    Your riddle is on chain. Close this to watch the network circle it.
                  </p>
                </div>
              )}
              {done && (
                <button type="button" onClick={onClose} className="btn btn-primary mt-4 w-full" data-cursor="hot">
                  Back to the vault
                </button>
              )}
            </div>
          ) : !wallet.address ? (
            <div className="text-center">
              <p className="text-sm text-muted">
                Connect a wallet to seal a riddle on Bradbury Testnet.
              </p>
              <button type="button" onClick={onConnect} className="btn btn-primary mt-4" data-cursor="hot">
                Connect wallet
              </button>
            </div>
          ) : confirming ? (
            <div>
              <p className="text-sm text-paper">
                This submits a transaction on Bradbury Testnet. Network fees apply. Continue?
              </p>
              <div className="mt-4 border border-[color:var(--line)] p-3">
                <span className="eyebrow">clue (public)</span>
                <p className="mt-1 text-sm text-paper">{clue.trim()}</p>
                <div className="hairline my-3" />
                <span className="eyebrow">answer (sealed)</span>
                <p className="mt-1 font-mono text-sm text-muted">
                  {ansLen} characters, hidden until cracked
                </p>
              </div>
              <div className="mt-4 flex gap-2.5">
                <button type="button" onClick={submit} className="btn btn-primary flex-1" data-cursor="hot">
                  Seal it
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="btn btn-ghost"
                  data-cursor="hot"
                >
                  Edit
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (valid) setConfirming(true);
              }}
            >
              <label className="eyebrow" htmlFor="clue-input">
                the clue, in the clear
              </label>
              <textarea
                id="clue-input"
                className="field mt-2 min-h-[88px] resize-y"
                value={clue}
                maxLength={MAX_CLUE}
                placeholder="A red or green fruit, said to keep the doctor away."
                onChange={(e) => setClue(e.target.value)}
              />
              <div className="mt-1.5 flex justify-between font-mono text-[0.62rem] text-faint">
                <span>{clueValid || clueLen === 0 ? 'everyone can read this' : `need ${MIN_CLUE}-${MAX_CLUE} characters`}</span>
                <span>
                  {clueLen}/{MAX_CLUE}
                </span>
              </div>

              <label className="eyebrow mt-5 block" htmlFor="answer-input">
                the answer, sealed on chain
              </label>
              <input
                id="answer-input"
                className="field mt-2"
                value={answer}
                maxLength={MAX_ANSWER}
                placeholder="apple"
                autoComplete="off"
                onChange={(e) => setAnswer(e.target.value)}
              />
              <div className="mt-1.5 flex justify-between font-mono text-[0.62rem] text-faint">
                <span>{ansValid || ansLen === 0 ? 'stripped from every view until a true HIT' : `need ${MIN_ANSWER}-${MAX_ANSWER} characters`}</span>
                <span>
                  {ansLen}/{MAX_ANSWER}
                </span>
              </div>

              <button type="submit" className="btn btn-primary mt-6 w-full" disabled={!valid} data-cursor="hot">
                Review and seal
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
