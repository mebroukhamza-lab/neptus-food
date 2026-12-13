import { fmtDate, fmtQty } from "@/lib/format";

export type MovementRow = {
  id: string;
  qty: number;
  created_at: string;
  label?: string;
  product: { name: string; unit: string } | null;
};

/** Compact list of recent stock movements. */
export function MovementList({
  rows,
  locale,
  unitLabel,
  empty,
}: {
  rows: MovementRow[];
  locale: string;
  unitLabel: (unit: string) => string;
  empty: string;
}) {
  if (rows.length === 0) return <p className="text-slate-500">{empty}</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {rows.map((r) => (
        <li key={r.id} className="flex justify-between gap-2 py-2 text-sm">
          <span>
            <span className="font-medium">{r.product?.name}</span>
            {r.label && <span className="text-slate-500"> · {r.label}</span>}
          </span>
          <span className="shrink-0 text-end">
            <span dir="ltr" className={r.qty < 0 ? "text-red-600" : "text-emerald-700"}>
              {r.qty > 0 ? "+" : ""}
              {fmtQty(locale, r.qty)}
            </span>{" "}
            {r.product ? unitLabel(r.product.unit) : ""}
            <br />
            <span className="text-xs text-slate-400">{fmtDate(locale, r.created_at)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
