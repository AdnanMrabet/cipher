'use client';

import type { WalletState } from '@/hooks/useWallet';
import { Mark } from './Mark';
import { WalletControl } from './WalletControl';

interface SplitHeaderProps {
  wallet: WalletState;
  onPose: () => void;
}

const NAV = [
  { href: '#how', label: 'Protocol' },
  { href: '#riddles', label: 'The riddles' },
];

// A split, two-row header: brand + redacted tagline up top, then a hard rule,
// then nav + wallet control. Deliberately not a single bar.
export function SplitHeader({ wallet, onPose }: SplitHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[color:var(--line)] bg-[color:var(--ink)]/95 backdrop-blur">
      <div className="shell">
        {/* row one: brand + redacted tagline */}
        <div className="flex items-center justify-between gap-4 py-3">
          <a href="#top" className="flex items-center gap-2.5" aria-label="Cipher home">
            <Mark size={26} />
            <span className="font-display text-xl leading-none">cipher</span>
          </a>
          <div className="hidden items-center gap-2 sm:flex">
            <span className="eyebrow">classified:</span>
            <span className="redact font-mono text-xs">answer sealed under consensus</span>
          </div>
        </div>
      </div>

      <div className="border-t border-[color:var(--line)]">
        <div className="shell">
          {/* row two: nav + wallet */}
          <div className="flex items-center justify-between gap-4 py-2.5">
            <nav className="flex items-center gap-1" aria-label="Primary">
              {NAV.map((n) => (
                <a
                  key={n.href}
                  href={n.href}
                  className="btn btn-ghost"
                  data-cursor="hot"
                >
                  {n.label}
                </a>
              ))}
              <button
                type="button"
                onClick={onPose}
                className="btn btn-ghost hidden sm:inline-flex"
                data-cursor="hot"
              >
                Pose
              </button>
            </nav>
            <WalletControl wallet={wallet} />
          </div>
        </div>
      </div>
    </header>
  );
}
