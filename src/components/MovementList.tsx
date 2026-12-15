import { Inbox, type LucideIcon } from "lucide-react";
import { fmtDate, fmtQty } from "@/lib/format";
import { FoodAvatar } from "./FoodAvatar";

export type MovementRow = {
  id: string;
  qty: number;
  created_at: string;
  label?: string;
  product: { name: string; unit: string } | null;
};

/** Recent stock movements: food emoji, the change signed and colored (green added, paprika removed). */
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
        return (
          <li key={r.id} className="flex items-center gap-3 border-b border-sand-100 py-3 last:border-b-0">
            <FoodAvatar name={r.product?.name ?? ""} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-ink-900">{r.product?.name}</span>
              <span className="block truncate text-xs text-sand-500">
                {r.label ? `${r.label} · ` : ""}
                {fmtDate(locale, r.created_at)}
              </span>
            </span>
            <span className={`shrink-0 font-medium ${added ? "text-mint-700" : "text-paprika-600"}`}>
              <span className="num" dir="ltr">
                {added ? "+" : ""}
                {fmtQty(locale, r.qty)}
              </span>{" "}
              <span className="text-xs text-sand-500">{r.product ? unitLabel(r.product.unit) : ""}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Empty list: a quiet icon, a short line, and what to do next. */
export function EmptyState({
  text,
  hint,
  icon: Icon = Inbox,
  action,
}: {
  text: string;
  hint?: string;
  icon?: LucideIcon;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center">
      <span
        className="mb-2 flex size-10 items-center justify-center rounded-xl border border-sand-200 bg-sand-100/60 text-sand-500"
        aria-hidden
      >
        <Icon className="size-[18px]" strokeWidth={1.5} />
      </span>
      <p className="font-display text-base font-semibold text-ink-900">{text}</p>
      {hint && <p className="max-w-sm text-sm text-sand-500">{hint}</p>}
      {action && (
        <a href={action.href} className="btn-secondary mt-2 px-4 py-2 text-sm">
          {action.label}
        </a>
      )}
    </div>
  );
}
