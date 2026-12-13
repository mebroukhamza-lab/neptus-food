import { ArrowDownLeft, ArrowUpRight, Inbox } from "lucide-react";
import { fmtDate, fmtQty } from "@/lib/format";

export type MovementRow = {
  id: string;
  qty: number;
  created_at: string;
  label?: string;
  product: { name: string; unit: string } | null;
};

/** Compact list of recent stock movements: green for stock added, paprika for stock removed. */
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
  if (rows.length === 0) return <EmptyState text={empty} />;
  return (
    <ul className="flex flex-col">
      {rows.map((r) => {
        const added = r.qty >= 0;
        const Icon = added ? ArrowDownLeft : ArrowUpRight;
        return (
          <li key={r.id} className="flex items-center gap-3 border-b border-sand-100 py-3 last:border-b-0">
            <span className={`icon-chip size-9 rounded-xl ${added ? "bg-mint-50 text-mint-600" : "bg-paprika-50 text-paprika-600"}`}>
              <Icon className="size-4" strokeWidth={2.5} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-ink-900">{r.product?.name}</span>
              <span className="block truncate text-xs text-sand-500">
                {r.label ? `${r.label} · ` : ""}
                {fmtDate(locale, r.created_at)}
              </span>
            </span>
            <span className={`shrink-0 font-bold ${added ? "text-mint-700" : "text-paprika-600"}`}>
              <span dir="ltr">
                {added ? "+" : ""}
                {fmtQty(locale, r.qty)}
              </span>{" "}
              <span className="text-xs font-semibold text-sand-500">{r.product ? unitLabel(r.product.unit) : ""}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-8 text-center text-sand-500">
      <span className="icon-chip bg-sand-100 text-sand-500">
        <Inbox className="size-5" />
      </span>
      <p className="text-sm">{text}</p>
    </div>
  );
}
