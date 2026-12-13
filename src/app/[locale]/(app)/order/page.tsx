import { getTranslations } from "next-intl/server";
import { getContext, getStock, isLow, type ProductStock } from "@/lib/context";
import { fmtQty } from "@/lib/format";

/** Bring stock back up to twice the minimum level. */
function suggestedQty(p: ProductStock) {
  const target = p.min_level * 2;
  const qty = Math.max(target - Math.max(p.stock, 0), p.min_level);
  return p.unit === "piece" || p.unit === "pack" ? Math.ceil(qty) : Math.round(qty * 10) / 10;
}

export default async function OrderPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "order" });
  const c = await getTranslations({ locale, namespace: "common" });

  const [stock, { data: suppliers }] = await Promise.all([
    getStock(ctx),
    ctx.supabase.from("suppliers").select("id, name, whatsapp").eq("business_id", ctx.businessId),
  ]);
  const low = stock.filter(isLow);

  const groups = new Map<string, ProductStock[]>();
  for (const p of low) {
    const key = p.supplier_id ?? "";
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  const supplierById = new Map((suppliers ?? []).map((s) => [s.id as string, s]));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="text-slate-500">{t("help")}</p>
      </div>

      {low.length === 0 && <p className="card text-emerald-700">✓ {t("empty")}</p>}

      {[...groups.entries()].map(([supplierId, items]) => {
        const supplier = supplierById.get(supplierId);
        const lines = items.map((p) => `- ${p.name}: ${fmtQty(locale, suggestedQty(p))} ${c(`units.${p.unit}`)}`);
        const message = [t("greeting", { business: ctx.businessName }), ...lines, t("thanks")].join("\n");
        const waLink = supplier?.whatsapp
          ? `https://wa.me/${supplier.whatsapp}?text=${encodeURIComponent(message)}`
          : null;

        return (
          <section key={supplierId || "none"} className="card flex flex-col gap-3">
            <h2 className="text-lg font-semibold">{supplier?.name ?? t("noSupplierGroup")}</h2>
            <ul className="divide-y divide-slate-100">
              {items.map((p) => (
                <li key={p.product_id} className="flex justify-between py-2">
                  <span>
                    {p.name}{" "}
                    <span className="text-xs text-red-600">
                      ({fmtQty(locale, p.stock)} / {fmtQty(locale, p.min_level)})
                    </span>
                  </span>
                  <span className="font-semibold">
                    {fmtQty(locale, suggestedQty(p))} {c(`units.${p.unit}`)}
                  </span>
                </li>
              ))}
            </ul>
            {waLink ? (
              <a className="btn bg-emerald-600 hover:bg-emerald-700" href={waLink} target="_blank" rel="noopener noreferrer">
                💬 {t("send")}
              </a>
            ) : (
              supplierId && <p className="text-sm text-amber-700">{t("noPhone")}</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
