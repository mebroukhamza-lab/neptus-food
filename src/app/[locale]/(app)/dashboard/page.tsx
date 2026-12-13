import { getTranslations } from "next-intl/server";
import { getContext, getStock, isLow } from "@/lib/context";
import { fmtDate, fmtMoney, fmtQty } from "@/lib/format";

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "dashboard" });
  const c = await getTranslations({ locale, namespace: "common" });
  const m = await getTranslations({ locale, namespace: "movement" });

  const stock = await getStock(ctx);
  const low = stock.filter(isLow);
  const stockValue = stock.reduce((sum, p) => sum + Math.max(0, p.stock) * p.unit_cost, 0);

  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
  const [{ data: waste }, { data: recent }] = await Promise.all([
    ctx.supabase
      .from("stock_movements")
      .select("qty, products(unit_cost)")
      .eq("business_id", ctx.businessId)
      .eq("type", "waste")
      .gte("created_at", weekAgo),
    ctx.supabase
      .from("stock_movements")
      .select("id, type, qty, created_at, products(name, unit)")
      .eq("business_id", ctx.businessId)
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const wasteValue = (waste ?? []).reduce((sum, w) => {
    const cost = Number((w.products as unknown as { unit_cost: number } | null)?.unit_cost ?? 0);
    return sum + -Number(w.qty) * cost;
  }, 0);

  const tiles = [
    { label: t("lowStock"), value: String(low.length), alert: low.length > 0 },
    { label: t("stockValue"), value: fmtMoney(locale, stockValue, c("currency")) },
    { label: t("wasteWeek"), value: fmtMoney(locale, wasteValue, c("currency")), alert: wasteValue > 0 },
    { label: t("productCount"), value: String(stock.length) },
  ];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">{t("title")}</h1>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="card">
            <p className="text-sm text-slate-500">{tile.label}</p>
            <p className={`mt-1 text-2xl font-bold ${tile.alert ? "text-red-600" : "text-slate-900"}`}>
              {tile.value}
            </p>
          </div>
        ))}
      </div>

      {stock.length === 0 ? (
        <div className="card flex flex-col items-start gap-3">
          <p>{t("getStarted")}</p>
          <a className="btn" href={`/${locale}/products`}>{c("add")}</a>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <section className="card">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold">{t("lowList")}</h2>
              {low.length > 0 && (
                <a className="text-sm font-semibold text-brand-600" href={`/${locale}/order`}>{t("orderNow")} →</a>
              )}
            </div>
            {low.length === 0 ? (
              <p className="text-slate-500">{t("allGood")}</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {low.map((p) => (
                  <li key={p.product_id} className="flex justify-between py-2">
                    <span>{p.name}</span>
                    <span className="font-semibold text-red-600">
                      {fmtQty(locale, p.stock)} / {fmtQty(locale, p.min_level)} {c(`units.${p.unit}`)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card">
            <h2 className="mb-2 font-semibold">{t("recent")}</h2>
            {(recent ?? []).length === 0 ? (
              <p className="text-slate-500">{t("noMovements")}</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {(recent ?? []).map((r) => {
                  const p = r.products as unknown as { name: string; unit: string } | null;
                  const qty = Number(r.qty);
                  return (
                    <li key={r.id} className="flex justify-between gap-2 py-2 text-sm">
                      <span>
                        <span className="text-slate-500">{m(r.type)}</span> · {p?.name}
                      </span>
                      <span className="shrink-0 text-end">
                        <span className={qty < 0 ? "text-red-600" : "text-emerald-700"} dir="ltr">
                          {qty > 0 ? "+" : ""}
                          {fmtQty(locale, qty)}
                        </span>{" "}
                        {p ? c(`units.${p.unit}`) : ""}
                        <br />
                        <span className="text-xs text-slate-400">{fmtDate(locale, r.created_at)}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
