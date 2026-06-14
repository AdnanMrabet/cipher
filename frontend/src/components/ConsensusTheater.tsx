'use client';

import { Loader2, Check, Circle, Info } from 'lucide-react';
import type { TxState } from '@/hooks/useTransaction';
import { EXPLORER } from '@/lib/contract';
import { verdictStyle } from '@/lib/format';

interface ConsensusTheaterProps {
  tx: TxState;
}

const PHASES = [
  { key: 'sign', label: 'Sign the request', match: ['wallet'] },
  { key: 'submit', label: 'Submit to Bradbury', match: ['submitted'] },
  { key: 'leader', label: 'Cryptographer drafts a ruling', status: ['PENDING', 'PROPOSING'] },
  { key: 'consensus', label: 'Validators seal the verdict', status: ['COMMITTING', 'REVEALING'] },
  { key: 'final', label: 'Recorded on chain', status: ['ACCEPTED', 'FINALIZED'] },
];

type StepState = 'done' | 'active' | 'todo';

function resolveStates(tx: TxState): StepState[] {
  const order = ['idle', 'wallet', 'submitted', 'consensus', 'confirmed', 'error'];
  const pIdx = order.indexOf(tx.phase);
  const s = tx.liveStatus;

  const done = (cond: boolean): StepState => (cond ? 'done' : 'todo');

  // sign
  const sign: StepState = pIdx > order.indexOf('wallet') ? 'done' : tx.phase === 'wallet' ? 'active' : 'todo';
  // submit
  const submit: StepState =
    pIdx > order.indexOf('submitted') ? 'done' : tx.phase === 'submitted' ? 'active' : 'todo';
  // leader draft
  const leaderActive = tx.phase === 'consensus' && (s === 'PENDING' || s === 'PROPOSING' || s === '');
  const leaderDone = !!tx.draft || ['COMMITTING', 'REVEALING', 'ACCEPTED', 'FINALIZED'].includes(s);
  const leader: StepState = leaderDone ? 'done' : leaderActive ? 'active' : 'todo';
  // consensus
  const consActive = tx.phase === 'consensus' && ['COMMITTING', 'REVEALING'].includes(s);
  const consDone = ['ACCEPTED', 'FINALIZED'].includes(s);
  const consensus: StepState = consDone ? 'done' : consActive ? 'active' : 'todo';
  // final
  const final: StepState = tx.phase === 'confirmed' ? 'done' : consDone ? 'done' : 'todo';

  void done;
  return [sign, submit, leader, consensus, final];
}

function StepIcon({ state }: { state: StepState }) {
  if (state === 'done') return <Check size={15} className="text-[color:var(--signal)]" />;
  if (state === 'active') return <Loader2 size={15} className="animate-spin text-[color:var(--signal)]" />;
  return <Circle size={9} className="text-faint" />;
}

// Staged consensus theater driven by real transaction status. A guess ruling
// can take one to five minutes or more, so the phases double as reassurance.
export function ConsensusTheater({ tx }: ConsensusTheaterProps) {
  const states = resolveStates(tx);
  const draft = tx.draft;
  const ds = draft ? verdictStyle(draft.verdict) : null;
  const timeoutInfo = tx.liveStatus === 'LEADER_TIMEOUT' || tx.liveStatus === 'VALIDATORS_TIMEOUT';

  return (
    <div className="panel relative overflow-hidden p-5">
      <div className="scanlines" />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <span className="eyebrow">consensus in session</span>
          <span className="font-mono text-xs text-muted">{tx.liveStatus || 'PENDING'}</span>
        </div>

        <ul className="mt-4 flex flex-col gap-2.5">
          {PHASES.map((p, i) => (
            <li key={p.key} className="flex items-center gap-3">
              <span className="flex h-5 w-5 items-center justify-center">
                <StepIcon state={states[i]} />
              </span>
              <span
                className={`font-mono text-xs ${
                  states[i] === 'todo' ? 'text-faint' : 'text-paper'
                }`}
              >
                {p.label}
              </span>
            </li>
          ))}
        </ul>

        {draft && ds && (
          <div className="mt-5 border border-[color:var(--line)] p-3">
            <span className="eyebrow">the cryptographer{"'"}s read, sealing under consensus</span>
            <div className="mt-2 flex items-center gap-3">
              <span className="tag" style={{ color: ds.color, borderColor: ds.color }}>
                {ds.label}
              </span>
              {typeof draft.proximity === 'number' && (
                <span className="font-mono text-sm text-paper">proximity {draft.proximity}</span>
              )}
            </div>
            {draft.note && <p className="mt-2 text-xs text-muted">{draft.note}</p>}
            <p className="mt-2 font-mono text-[0.62rem] text-faint">
              A leaning, not the final word. Validators may revise it.
            </p>
          </div>
        )}

        {timeoutInfo && (
          <div className="mt-4 flex items-start gap-2 border border-[color:var(--line)] p-3 text-xs text-muted">
            <Info size={14} className="mt-0.5 text-muted shrink-0" />
            <span>
              The network rotated the leader after a timeout. This is routine under load and the
              ruling keeps moving toward consensus.
            </span>
          </div>
        )}

        {tx.hash && (
          <a
            href={`${EXPLORER}/tx/${tx.hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex font-mono text-xs text-[color:var(--signal)] hover:underline"
          >
            Track the transaction on the explorer
          </a>
        )}
      </div>
    </div>
  );
}
