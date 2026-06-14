'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyableProps {
  value: string;
  label?: string;
  className?: string;
}

// Copy-to-clipboard with a transient "Copied" tooltip.
export function Copyable({ value, label, className }: CopyableProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard may be blocked; fail quietly */
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`relative inline-flex items-center gap-2 font-mono text-xs text-muted hover:text-paper ${className ?? ''}`}
      aria-label={`Copy ${label ?? 'value'}`}
    >
      <span className="truncate">{label ?? value}</span>
      {copied ? (
        <Check size={13} className="text-[color:var(--signal)] shrink-0" />
      ) : (
        <Copy size={13} className="shrink-0" />
      )}
      {copied && <span className="tooltip">Copied</span>}
    </button>
  );
}
