/**
 * Stock level as a slim vertical meter. `fill` is 0–100; the tick at half
 * height is the minimum level (the gauge puts the minimum at 50%).
 */
export function StockJar({ fill, low, showMin, label }: { fill: number; low: boolean; showMin: boolean; label: string }) {
  const level = Math.max(0, Math.min(100, fill));
  return (
    <span role="img" aria-label={label} className="relative flex h-16 w-2.5 shrink-0 items-end rounded-full bg-sand-100 ring-1 ring-sand-200">
      <span
        className={`w-full rounded-full ${low ? "bg-paprika-500" : "bg-mint-600"}`}
        style={{ height: `${level}%` }}
      />
      {showMin && <span className="absolute inset-x-[-4px] top-1/2 h-0.5 rounded bg-ink-900/40" />}
    </span>
  );
}
