interface MarkProps {
  size?: number;
  className?: string;
}

// Cipher mark: a sealed glyph, a bracketed crosshair around a redacted core.
export function Mark({ size = 26, className }: MarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 3 H3 V9" stroke="var(--signal)" strokeWidth="1.6" />
      <path d="M27 3 H29 V9" stroke="var(--signal)" strokeWidth="1.6" />
      <path d="M5 29 H3 V23" stroke="var(--signal)" strokeWidth="1.6" />
      <path d="M27 29 H29 V23" stroke="var(--signal)" strokeWidth="1.6" />
      <rect x="9" y="13" width="14" height="6" fill="var(--paper)" />
      <path d="M16 6 V11 M16 21 V26" stroke="var(--muted)" strokeWidth="1.4" />
      <circle cx="16" cy="16" r="1.6" fill="var(--glitch)" />
    </svg>
  );
}
