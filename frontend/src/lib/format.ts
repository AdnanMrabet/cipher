import type { Verdict } from './contract';

export function shortAddress(addr: string, lead = 6, tail = 4): string {
  if (!addr) return '';
  if (addr.length <= lead + tail + 2) return addr;
  return `${addr.slice(0, lead)}...${addr.slice(-tail)}`;
}

const intFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export function formatInt(n: number): string {
  return intFormatter.format(Math.round(Number.isFinite(n) ? n : 0));
}

export function clamp01(n: number): number {
  if (n < 0) return 0;
  if (n > 100) return 100;
  return Math.round(n);
}

// ---- verdict styling ----------------------------------------------------

export interface VerdictStyle {
  label: string;
  color: string;
  glow: string;
  tone: 'hit' | 'warm' | 'cold';
}

const VERDICT_STYLE: Record<string, VerdictStyle> = {
  HIT: { label: 'HIT', color: 'var(--signal)', glow: 'rgba(57,255,20,0.28)', tone: 'hit' },
  WARM: { label: 'WARM', color: '#e6e6ea', glow: 'rgba(230,230,234,0.18)', tone: 'warm' },
  COLD: { label: 'COLD', color: '#7b7b86', glow: 'rgba(123,123,134,0.14)', tone: 'cold' },
};

export function verdictStyle(verdict: Verdict): VerdictStyle {
  return (
    VERDICT_STYLE[String(verdict).toUpperCase()] ?? {
      label: String(verdict || 'COLD').toUpperCase(),
      color: '#7b7b86',
      glow: 'rgba(123,123,134,0.14)',
      tone: 'cold',
    }
  );
}

// A proximity reading translated into a heat label and accent color.
export function heatColor(proximity: number): string {
  const p = clamp01(proximity);
  if (p >= 85) return 'var(--signal)';
  if (p >= 55) return '#cfe8a8';
  if (p >= 30) return '#9a9aa6';
  return '#6c6c78';
}

export function heatLabel(proximity: number): string {
  const p = clamp01(proximity);
  if (p >= 85) return 'BLISTERING';
  if (p >= 55) return 'WARMING';
  if (p >= 30) return 'TEPID';
  if (p > 0) return 'COLD TRAIL';
  return 'NO SIGNAL';
}
