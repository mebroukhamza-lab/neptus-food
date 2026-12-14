/**
 * Stock shown as a jar filling up. `fill` is 0–100; the dashed line at half
 * height is the minimum level (the gauge puts the minimum at 50%).
 */
export function StockJar({ fill, low, showMin, label }: { fill: number; low: boolean; showMin: boolean; label: string }) {
  // Inside of the jar body, from y=14 (shoulder) to y=58 (bottom)
  const top = 14;
  const bottom = 58;
  const level = bottom - ((bottom - top) * Math.max(0, Math.min(100, fill))) / 100;
  const color = low ? "var(--color-paprika-500)" : "var(--color-mint-600)";
  const id = `jar-${Math.random().toString(36).slice(2, 8)}`;

  return (
    <svg viewBox="0 0 44 62" className="h-16 w-auto shrink-0" role="img" aria-label={label}>
      <defs>
        <clipPath id={id}>
          <path d="M8 14 Q4 16 4 22 V52 Q4 58 10 58 H34 Q40 58 40 52 V22 Q40 16 36 14 Z" />
        </clipPath>
      </defs>
      {/* lid */}
      <rect x="9" y="3" width="26" height="8" rx="2.5" fill="var(--color-sand-500)" opacity="0.55" />
      {/* contents, with a little wave on top */}
      <g clipPath={`url(#${id})`}>
        <rect x="0" y="0" width="44" height="62" fill="var(--color-sand-100)" />
        <path
          d={`M0 ${level} Q11 ${level - 2.5} 22 ${level} T44 ${level} V62 H0 Z`}
          fill={color}
          opacity="0.9"
        />
        {showMin && (
          <line x1="4" x2="40" y1="36" y2="36" stroke="var(--color-ink-900)" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="3 3" />
        )}
        {/* glass shine */}
        <rect x="9" y="20" width="3.5" height="26" rx="1.75" fill="white" opacity="0.35" />
      </g>
      {/* glass outline */}
      <path
        d="M8 14 Q4 16 4 22 V52 Q4 58 10 58 H34 Q40 58 40 52 V22 Q40 16 36 14 Z"
        fill="none"
        stroke="var(--color-ink-900)"
        strokeOpacity="0.28"
        strokeWidth="2"
      />
      <path d="M8 14 H36" stroke="var(--color-ink-900)" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
