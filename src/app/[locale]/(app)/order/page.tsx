import { CircleCheck, MessageCircle, Truck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { FoodAvatar } from "@/components/FoodAvatar";
import { PageHeader } from "@/components/PageHeader";
import { getContext, getStock, isLow, type ProductStock } from "@/lib/context";
import { fmtDate, fmtQty } from "@/lib/format";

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
          <CircleCheck className="size-9 text-mint-700" strokeWidth={1.8} aria-hidden />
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
          <section key={supplierId || "none"} className="flex flex-col gap-4">
            {/* The order as a paper ticket */}
            <div className="ticket mx-auto w-full max-w-xl px-5 pt-5 pb-6">
              <div className="flex flex-col items-center gap-1 text-center">
                <p className="ticket-head">{t("ticketTitle")}</p>
                <p className="font-display text-lg font-bold">{ctx.businessName}</p>
                <p className="num text-xs text-sand-500">{fmtDate(locale, new Date().toISOString())}</p>
              </div>
              <div className="ticket-rule my-4" />
              <div className="flex items-center gap-3">
                <span className="icon-chip size-10 rounded-xl bg-sand-100 text-ink-700">
                  <Truck className="size-5" strokeWidth={2.2} />
                </span>
                <div className="min-w-0">
                  <p className="ticket-head">{t("ticketFor")}</p>
                  <h2 className="truncate font-display text-xl font-bold">{supplier?.name ?? t("noSupplierGroup")}</h2>
                  {supplier?.whatsapp && <p className="num text-sm text-sand-500" dir="ltr">+{supplier.whatsapp}</p>}
                </div>
              </div>
              <ul className="mt-4 flex flex-col gap-2.5">
                {items.map((p) => (
                  <li key={p.product_id} className="flex items-end gap-2">
                    <FoodAvatar name={p.name} size="sm" />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{p.name}</span>
                      <span className="num block text-xs text-paprika-600" dir="ltr">
                        {t("inStockNow")} {fmtQty(locale, p.stock)} / {fmtQty(locale, p.min_level)}
                      </span>
                    </span>
                    <span className="leader" aria-hidden />
                    <span className="shrink-0 text-lg font-bold">
                      <span className="num" dir="ltr">{fmtQty(locale, suggestedQty(p))}</span>{" "}
                      <span className="text-sm text-sand-500">{c(`units.${p.unit}`)}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="ticket-rule my-4" />
              <p className="flex items-center justify-between">
                <span className="ticket-head">{t("ticketItems")}</span>
                <span className="num text-lg font-bold">{items.length}</span>
              </p>
              <p className="ticket-head mt-4 text-center">{t("thanks")}</p>
            </div>
            <div className="mx-auto w-full max-w-xl">
              {waLink ? (
                <a className="btn-whatsapp w-full" href={waLink} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="size-5" strokeWidth={2.4} /> {t("send")}
                </a>
              ) : (
                supplierId && <p className="text-center text-sm font-semibold text-saffron-600">{t("noPhone")}</p>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
