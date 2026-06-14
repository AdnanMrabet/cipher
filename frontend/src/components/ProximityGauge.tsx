'use client';

import { clamp01, heatColor, heatLabel } from '@/lib/format';

interface ProximityGaugeProps {
  value: number;
  label?: string;
  pending?: boolean;
}

// A warm/cold proximity gauge reflecting a riddle's hottest reading.
export function ProximityGauge({ value, label = 'hottest read', pending }: ProximityGaugeProps) {
  const v = clamp01(value);
  const color = heatColor(v);
  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="eyebrow">{label}</span>
        <span
          className="font-mono text-xs tracking-[0.14em]"
          style={{ color }}
        >
          {pending ? 'SEALING' : `${heatLabel(v)} ${v}`}
        </span>
      </div>
      <div className="gauge-track mt-2" role="meter" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div
          className="gauge-fill"
          style={{
            width: `${pending ? Math.max(8, v) : v}%`,
            background: `linear-gradient(90deg, rgba(57,255,20,0.25), ${color})`,
            boxShadow: v >= 85 ? `0 0 14px ${color}` : 'none',
          }}
        />
      </div>
    </div>
  );
}
