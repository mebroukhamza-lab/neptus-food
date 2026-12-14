/**
 * Losses of the last 7 days, one bar per day (single series, one hue).
 * Values are labeled only on the highest day and today; every bar shows its
 * exact value on hover or keyboard focus, and a hidden table repeats the data
 * for screen readers.
 */
export function WasteChart({
  days,
  caption,
  todayLabel,
  emptyLabel,
}: {
  days: { key: string; short: string; long: string; value: number; valueLabel: string; isToday: boolean }[];
  caption: string;
  todayLabel: string;
  emptyLabel: string;
}) {
  const max = Math.max(...days.map((d) => d.value));
  const peak = max > 0 ? days.findIndex((d) => d.value === max) : -1;

  return (
    <figure>
      <div className="relative">
        {/* baseline + a recessive mid gridline */}
        <div className="pointer-events-none absolute inset-x-0 top-[calc(50%-1.25rem)] border-t border-dashed border-sand-200" />
        <div className="flex h-44 items-end gap-2 sm:gap-3" aria-hidden>
          {days.map((d, i) => {
            const h = max > 0 ? Math.max((d.value / max) * 100, d.value > 0 ? 4 : 0) : 0;
            const labeled = d.value > 0 && (i === peak || d.isToday);
            return (
              <div
                key={d.key}
                tabIndex={0}
                className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end outline-none"
              >
                {/* hover / focus tooltip */}
                <span className="pointer-events-none absolute bottom-[calc(100%-0.5rem)] z-10 hidden -translate-y-2 rounded-lg bg-ink-900 px-2.5 py-1.5 text-center text-xs whitespace-nowrap text-cream shadow-lift group-hover:block group-focus-visible:block">
                  <span className="block font-semibold">{d.long}</span>
                  <span className="num block font-bold" dir="ltr">{d.valueLabel}</span>
                </span>
                {labeled && (
                  <span className="num mb-1 text-[0.7rem] font-bold whitespace-nowrap text-ink-800 group-hover:invisible" dir="ltr">
                    {d.valueLabel}
                  </span>
                )}
                <div className="relative flex h-[calc(100%-2.5rem)] w-full items-end justify-center">
                  {/* full-height hit area, wider than the bar */}
                  <span className="absolute inset-0 rounded-lg transition group-hover:bg-sand-100 group-focus-visible:bg-sand-100" />
                  <span
                    className={`relative w-full max-w-9 rounded-t-[4px] transition ${
                      d.isToday ? "bg-paprika-500" : "bg-paprika-500/45 group-hover:bg-paprika-500/70"
                    }`}
                    style={{ height: `${h}%`, minHeight: d.value > 0 ? 3 : 0 }}
                  />
                </div>
                <span
                  className={`mt-2 h-5 truncate text-xs ${d.isToday ? "font-bold text-ink-900" : "font-medium text-sand-500"}`}
                >
                  {d.isToday ? todayLabel : d.short}
                </span>
              </div>
            );
          })}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-7 border-t border-sand-200" />
        {max === 0 && (
          <p className="absolute inset-x-0 top-1/3 text-center text-sm font-semibold text-mint-700">{emptyLabel}</p>
        )}
      </div>
      <table className="sr-only">
        <caption>{caption}</caption>
        <tbody>
          {days.map((d) => (
            <tr key={d.key}>
              <th scope="row">{d.long}</th>
              <td>{d.valueLabel}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
