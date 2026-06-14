'use client';

import { RotateCcw, ExternalLink, ShieldAlert } from 'lucide-react';
import { CONTRACT_ADDRESS, EXPLORER } from '@/lib/contract';

interface ErrorStateProps {
  message: string;
  diagnostic: boolean;
  onRetry: () => void;
}

// Styled error card. Chrome still renders around it; a contract-not-found or
// reverted read shows a precise diagnostic with an explorer link.
export function ErrorState({ message, diagnostic, onRetry }: ErrorStateProps) {
  return (
    <div className="panel relative overflow-hidden p-8">
      <div className="scanlines" />
      <div className="relative">
        <div className="flex items-center gap-2 text-[color:var(--glitch)]">
          <ShieldAlert size={18} />
          <span className="eyebrow text-[color:var(--glitch)]">read interrupted</span>
        </div>
        <p className="mt-4 text-base text-paper">{message}</p>
        {diagnostic && (
          <p className="mt-2 font-mono text-xs text-faint">
            Address {CONTRACT_ADDRESS}. Confirm the contract is deployed on Bradbury Testnet and the
            address is bound in lib/contract.ts.
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={onRetry} className="btn" data-cursor="hot">
            <RotateCcw size={14} />
            Retry read
          </button>
          <a
            href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost"
          >
            Inspect on explorer
            <ExternalLink size={13} />
          </a>
        </div>
      </div>
    </div>
  );
}
