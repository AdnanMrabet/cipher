'use client';

import { KeyRound } from 'lucide-react';

interface EmptyStateProps {
  onPose: () => void;
  canPose: boolean;
}

// Unique to Cipher: the vault is empty because no riddle has been sealed yet.
export function EmptyState({ onPose, canPose }: EmptyStateProps) {
  return (
    <div className="panel relative overflow-hidden p-10 text-center">
      <div className="scanlines" />
      <div className="relative">
        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[color:var(--line)] text-[color:var(--signal)]">
          <KeyRound size={20} />
        </div>
        <p className="eyebrow mt-6">vault empty</p>
        <h3 className="font-display mt-3 text-2xl">no riddle sealed yet</h3>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">
          The ledger holds zero ciphers. Be the first setter: bury an answer behind a clue and dare
          the network to read what is redacted.
        </p>
        <button
          type="button"
          onClick={onPose}
          className="btn btn-primary mt-6"
          data-cursor="hot"
        >
          {canPose ? 'Seal the first riddle' : 'Connect to seal a riddle'}
        </button>
      </div>
    </div>
  );
}
