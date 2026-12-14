import { ClipboardCheck, MessageCircle, ShoppingCart, Trash2 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { FoodAvatar } from "@/components/FoodAvatar";
import { PageHeader } from "@/components/PageHeader";
import { PrintButton } from "@/components/PrintButton";
import { getContext } from "@/lib/context";
import { fmtMoney, fmtQty, numberLocale } from "@/lib/format";

type Row = {
  type: "in" | "waste" | "adjust";
  qty: number;
  unit_cost: number | null;
  reason: string | null;
  products: { name: string; unit: string; unit_cost: number; supplier_id: string | null } | null;
};

const REASONS = ["expired", "spoiled", "broken", "staff", "other"] as const;

/** Adds `value` to `key` in a map and returns the map. */
function bump<K>(m: Map<K, number>, key: K, value: number) {
  m.set(key, (m.get(key) ?? 0) + value);
  return m;
}

export default async function ReportPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "report" });
  const c = await getTranslations({ locale, namespace: "common" });
  const w = await getTranslations({ locale, namespace: "waste" });
  const money = (v: number) => fmtMoney(locale, v, c("currency"));

  const to = new Date();
  const from = new Date(to.getTime() - 7 * 24 * 3600 * 1000);
  const [{ data }, { data: suppliers }] = await Promise.all([
    ctx.supabase
      .from("stock_movements")
      .select("type, qty, unit_cost, reason, products(name, unit, unit_cost, supplier_id)")
      .eq("business_id", ctx.businessId)
      .gte("created_at", from.toISOString()),
    ctx.supabase.from("suppliers").select("id, name").eq("business_id", ctx.businessId),
  ]);
  const rows = (data ?? []) as unknown as Row[];
  const supplierName = new Map((suppliers ?? []).map((s) => [s.id as string, s.name as string]));

  const costOf = (r: Row) => Number(r.unit_cost ?? r.products?.unit_cost ?? 0);

  // Purchases
  const deliveries = rows.filter((r) => r.type === "in");
  const spent = deliveries.reduce((s, r) => s + Number(r.qty) * costOf(r), 0);
  const bySupplier = new Map<string, number>();
  for (const r of deliveries) bump(bySupplier, r.products?.supplier_id ?? "", Number(r.qty) * costOf(r));

  // Waste
  const wastes = rows.filter((r) => r.type === "waste");
  const wasteTotal = wastes.reduce((s, r) => s + -Number(r.qty) * costOf(r), 0);
  const byReason = new Map<string, number>();
  const byProduct = new Map<string, { value: number; qty: number; unit: string }>();
  for (const r of wastes) {
    const v = -Number(r.qty) * costOf(r);
    bump(byReason, r.reason ?? "other", v);
    const name = r.products?.name ?? "";
    const prev = byProduct.get(name) ?? { value: 0, qty: 0, unit: r.products?.unit ?? "piece" };
    byProduct.set(name, { ...prev, value: prev.value + v, qty: prev.qty + -Number(r.qty) });
  }

  // Stock count differences (only what went missing)
  const missingRows = rows.filter((r) => r.type === "adjust" && Number(r.qty) < 0);
  const missingTotal = missingRows.reduce((s, r) => s + -Number(r.qty) * costOf(r), 0);
  const missingByProduct = new Map<string, { value: number; qty: number; unit: string }>();
  for (const r of missingRows) {
    const name = r.products?.name ?? "";
    const prev = missingByProduct.get(name) ?? { value: 0, qty: 0, unit: r.products?.unit ?? "piece" };
    missingByProduct.set(name, {
      ...prev,
      value: prev.value + -Number(r.qty) * costOf(r),
      qty: prev.qty + -Number(r.qty),
    });
  }

  const day = (d: Date) => new Intl.DateTimeFormat(numberLocale(locale), { day: "numeric", month: "long" }).format(d);
  const shareText = t("shareText", {
    business: ctx.businessName,
    spent: money(spent),
    waste: money(wasteTotal),
    missing: money(missingTotal),
  });

  const totals = [
    { label: t("spent"), value: money(spent), sub: t("deliveries", { count: deliveries.length }), icon: ShoppingCart, tone: "bg-ocean-100 text-ocean-600" },
    { label: t("wasteTotal"), value: money(wasteTotal), icon: Trash2, tone: "bg-paprika-100 text-paprika-600" },
    { label: t("countMissing"), value: money(missingTotal), icon: ClipboardCheck, tone: "bg-saffron-100 text-saffron-600" },
  ];

  const maxSupplier = Math.max(1, ...bySupplier.values());
  const maxReason = Math.max(1, ...byReason.values());

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        section="report"
        title={t("title")}
        subtitle={t("period", { from: day(from), to: day(to) })}
        action={
          <div className="flex gap-2 print:hidden">
            <PrintButton label={t("print")} />
            <a
              className="btn-whatsapp px-4 py-2 text-sm"
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="size-4" /> {t("share")}
            </a>
          </div>
        }
      />

      {/* The week's totals as a till receipt */}
      <div className="ticket mx-auto w-full max-w-xl px-5 pt-5 pb-6">
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="ticket-head">{t("ticketTitle")}</p>
          <p className="font-display text-lg font-bold">{ctx.businessName}</p>
          <p className="num text-xs text-sand-500">{t("period", { from: day(from), to: day(to) })}</p>
        </div>
        <div className="ticket-rule my-4" />
        <ul className="flex flex-col gap-3">
          {totals.map(({ label, value, sub, icon: Icon, tone }) => (
            <li key={label} className="flex items-end gap-2">
              <span className={`icon-chip size-9 rounded-xl ${tone}`}>
                <Icon className="size-4" strokeWidth={2.4} />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">{label}</span>
                {sub && <span className="block text-xs text-sand-500">{sub}</span>}
              </span>
              <span className="leader" aria-hidden />
              <span className="num shrink-0 text-lg font-bold whitespace-nowrap" dir="ltr">{value}</span>
            </li>
          ))}
        </ul>
        <div className="ticket-rule my-4" />
        <p className="flex items-end gap-2">
          <span className="font-display text-lg font-bold">{t("ticketLost")}</span>
          <span className="leader" aria-hidden />
          <span className="num shrink-0 text-2xl font-bold text-paprika-600 whitespace-nowrap" dir="ltr">
            {money(wasteTotal + missingTotal)}
          </span>
        </p>
        <p className="ticket-head mt-5 text-center">{t("ticketFooter")}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-3 font-display text-xl font-bold">{t("bySupplier")}</h2>
          {bySupplier.size === 0 ? (
            <p className="text-sm text-sand-500">{t("none")}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {[...bySupplier.entries()]
                .sort((a, b) => b[1] - a[1])
                .map(([id, v]) => (
                  <li key={id || "none"}>
                    <div className="flex justify-between gap-2 text-sm">
                      <span className="font-semibold">{id ? supplierName.get(id) : c("noSupplier")}</span>
                      <span className="num font-bold" dir="ltr">{money(v)}</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-sand-100">
                      <div className="h-full rounded-full bg-ocean-500" style={{ width: `${(v / maxSupplier) * 100}%` }} />
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </section>

        <section className="card">
          <h2 className="mb-3 font-display text-xl font-bold">{t("wasteByReason")}</h2>
          {byReason.size === 0 ? (
            <p className="text-sm text-sand-500">{t("none")}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {[...byReason.entries()]
                .sort((a, b) => b[1] - a[1])
                .map(([reason, v]) => (
                  <li key={reason}>
                    <div className="flex justify-between gap-2 text-sm">
                      <span className="font-semibold">
                        {(REASONS as readonly string[]).includes(reason) ? w(`reasons.${reason}`) : reason}
                      </span>
                      <span className="num font-bold text-paprika-600" dir="ltr">{money(v)}</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-sand-100">
                      <div className="h-full rounded-full bg-paprika-500" style={{ width: `${(v / maxReason) * 100}%` }} />
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </section>

        {[
          { title: t("topWaste"), data: byProduct, tone: "text-paprika-600" },
          { title: t("missingItems"), data: missingByProduct, tone: "text-saffron-600" },
        ].map(({ title, data: map, tone }) => (
          <section key={title} className="card">
            <h2 className="mb-2 font-display text-xl font-bold">{title}</h2>
            {map.size === 0 ? (
              <p className="text-sm text-sand-500">{t("none")}</p>
            ) : (
              <ul className="divide-y divide-sand-100">
                {[...map.entries()]
                  .sort((a, b) => b[1].value - a[1].value)
                  .slice(0, 8)
                  .map(([name, v]) => (
                    <li key={name} className="flex items-center gap-3 py-2.5">
                      <FoodAvatar name={name} size="sm" />
                      <span className="min-w-0 flex-1 truncate font-semibold">{name}</span>
                      <span className="text-sm text-sand-500">
                        <span className="num" dir="ltr">{fmtQty(locale, v.qty)}</span> {c(`units.${v.unit}`)}
                      </span>
                      <span className={`num w-28 text-end font-bold ${tone}`} dir="ltr">{money(v.value)}</span>
                    </li>
                  ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
