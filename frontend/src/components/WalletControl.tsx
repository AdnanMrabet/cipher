'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Wallet, AlertTriangle } from 'lucide-react';
import type { WalletState } from '@/hooks/useWallet';
import { shortAddress } from '@/lib/format';
import { Copyable } from './Copyable';

interface WalletControlProps {
  wallet: WalletState;
}

// Connect, then a dropdown exposing the full address (copyable), GEN balance,
// and a disconnect action.
export function WalletControl({ wallet }: WalletControlProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!wallet.address) {
    return (
      <button
        type="button"
        onClick={wallet.connect}
        disabled={wallet.connecting}
        className="btn btn-primary"
        data-cursor="hot"
      >
        <Wallet size={14} />
        {wallet.connecting ? 'Linking' : wallet.hasProvider ? 'Connect wallet' : 'Get a wallet'}
      </button>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="btn"
        aria-haspopup="menu"
        aria-expanded={open}
        data-cursor="hot"
      >
        <span className="dot" style={{ background: wallet.onChain ? 'var(--signal)' : 'var(--glitch)' }} />
        {shortAddress(wallet.address)}
        <ChevronDown size={13} />
      </button>

      {open && (
        <div
          role="menu"
          className="panel absolute right-0 z-50 mt-2 w-72 p-4"
          style={{ boxShadow: '0 24px 60px rgba(0,0,0,0.6)' }}
        >
          <p className="eyebrow">linked operative</p>
          <div className="mt-2">
            <Copyable value={wallet.address} label={wallet.address} className="break-all" />
          </div>

          <div className="hairline my-3" />

          <div className="flex items-center justify-between">
            <span className="eyebrow">balance</span>
            <span className="font-mono text-sm text-paper">
              {wallet.balance ?? '0'} <span className="text-faint">GEN</span>
            </span>
          </div>

          {!wallet.onChain && (
            <div className="mt-3 flex items-start gap-2 border border-[color:var(--line)] p-2.5 text-xs text-muted">
              <AlertTriangle size={14} className="mt-0.5 text-[color:var(--glitch)] shrink-0" />
              <span>Wrong network. Switch to Bradbury Testnet to seal or guess.</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              wallet.disconnect();
              setOpen(false);
            }}
            className="btn btn-ghost mt-4 w-full"
            role="menuitem"
            data-cursor="hot"
          >
            <LogOut size={14} />
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}
