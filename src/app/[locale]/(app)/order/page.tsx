import { MessageCircle, Truck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { FoodAvatar } from "@/components/FoodAvatar";
import { PageHeader } from "@/components/PageHeader";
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
    <div className="flex flex-col gap-6">
      <PageHeader section="order" title={t("title")} subtitle={t("help")} />

      {low.length === 0 && (
        <div className="card flex flex-col items-center gap-3 py-12 text-center">
          <span className="text-5xl" aria-hidden>👨‍🍳</span>
          <p className="font-display text-xl font-bold text-mint-700">{t("empty")}</p>
        </div>
      )}

      {[...groups.entries()].map(([supplierId, items]) => {
        const supplier = supplierById.get(supplierId);
        const lines = items.map((p) => `- ${p.name}: ${fmtQty(locale, suggestedQty(p))} ${c(`units.${p.unit}`)}`);
        const message = [t("greeting", { business: ctx.businessName }), ...lines, t("thanks")].join("\n");
        const waLink = supplier?.whatsapp
          ? `https://wa.me/${supplier.whatsapp}?text=${encodeURIComponent(message)}`
          : null;

        return (
          <section key={supplierId || "none"} className="card flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="icon-chip bg-sand-100 text-ink-700">
                <Truck className="size-5" strokeWidth={2.2} />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold">{supplier?.name ?? t("noSupplierGroup")}</h2>
                {supplier?.whatsapp && <p className="text-sm text-sand-500" dir="ltr">+{supplier.whatsapp}</p>}
              </div>
            </div>
            <ul className="divide-y divide-sand-100">
              {items.map((p) => (
                <li key={p.product_id} className="flex items-center justify-between gap-3 py-3">
                  <span className="flex min-w-0 items-center gap-3">
                    <FoodAvatar name={p.name} size="sm" />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{p.name}</span>
                      <span className="badge-low mt-0.5" dir="ltr">
                        {fmtQty(locale, p.stock)} / {fmtQty(locale, p.min_level)}
                      </span>
                    </span>
                  </span>
                  <span className="shrink-0 rounded-xl bg-mint-50 px-3 py-1 font-bold text-mint-700">
                    <span dir="ltr">{fmtQty(locale, suggestedQty(p))}</span> {c(`units.${p.unit}`)}
                  </span>
                </li>
              ))}
            </ul>
            {waLink ? (
              <a className="btn-whatsapp" href={waLink} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="size-5" strokeWidth={2.4} /> {t("send")}
              </a>
            ) : (
              supplierId && <p className="text-sm text-saffron-600">{t("noPhone")}</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
