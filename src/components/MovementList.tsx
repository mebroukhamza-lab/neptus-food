import { ArrowDown, ArrowUp } from "lucide-react";
import { fmtDate, fmtQty } from "@/lib/format";
import { FoodAvatar } from "./FoodAvatar";

export type MovementRow = {
  id: string;
  qty: number;
  created_at: string;
  label?: string;
  product: { name: string; unit: string } | null;
};

/** Recent stock movements: food emoji, with a green (added) or paprika (removed) badge. */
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
        const Arrow = added ? ArrowUp : ArrowDown;
        return (
          <li key={r.id} className="flex items-center gap-3 border-b border-sand-100 py-3 last:border-b-0">
            <span className="relative">
              <FoodAvatar name={r.product?.name ?? ""} size="sm" />
              <span
                className={`absolute -end-1 -bottom-1 flex size-4.5 items-center justify-center rounded-full ring-2 ring-white ${
                  added ? "bg-mint-600" : "bg-paprika-500"
                } text-white`}
              >
                <Arrow className="size-3" strokeWidth={3} />
              </span>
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
    <div className="flex flex-col items-center gap-3 py-10 text-center text-sand-500">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-sand-100 text-3xl" aria-hidden>
        🍽️
      </span>
      <p className="text-sm font-medium">{text}</p>
    </div>
  );
}
