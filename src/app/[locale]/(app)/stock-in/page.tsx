import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/PageHeader";
import { MovementList } from "@/components/MovementList";
import { Notice } from "@/components/Notice";
import { SaveStamp } from "@/components/SaveStamp";
import { recordDelivery } from "@/lib/actions";
import { getContext, getStock } from "@/lib/context";
import { fmtQty } from "@/lib/format";
import { productEmoji } from "@/lib/emoji";
import { SubmitButton } from "@/components/SubmitButton";

export default async function StockInPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ok?: string; error?: string; p?: string; q?: string }>;
}) {
  const { locale } = await params;
  const { ok, error, p: savedId, q: savedQty } = await searchParams;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "stockIn" });
  const c = await getTranslations({ locale, namespace: "common" });
  const d = await getTranslations({ locale, namespace: "dashboard" });

  const [stock, { data: recent }] = await Promise.all([
    getStock(ctx),
    ctx.supabase
      .from("stock_movements")
      .select("id, qty, created_at, note, products(name, unit)")
      .eq("business_id", ctx.businessId)
      .eq("type", "in")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  // Product just saved, for the stamp
  const saved = ok && savedId && Number(savedQty) > 0 ? stock.find((s) => s.product_id === savedId) : undefined;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader section="stock-in" title={t("title")} subtitle={t("help")} />
      {saved ? (
        <SaveStamp
          kind="in"
          title={c("stampIn")}
          amount={`+${fmtQty(locale, Number(savedQty))} ${c(`units.${saved.unit}`)}`}
          product={saved.name}
        />
      ) : (
        <Notice ok={ok} error={error} okText={c("saved")} errorText={c("error")} />
      )}

      <form action={recordDelivery} className="card grid grid-cols-1 gap-3 md:grid-cols-4 md:items-end">
        <input type="hidden" name="locale" value={locale} />
        <div className="md:col-span-2">
          <label className="label" htmlFor="product_id">{t("product")}</label>
          <select className="input" id="product_id" name="product_id" required defaultValue="">
            <option value="" disabled>—</option>
            {stock.map((p) => (
              <option key={p.product_id} value={p.product_id}>
                {productEmoji(p.name)} {p.name} ({c(`units.${p.unit}`)})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="qty">{t("qty")}</label>
          <input className="input" id="qty" name="qty" inputMode="decimal" required />
        </div>
        <div>
          <label className="label" htmlFor="unit_cost">
            {t("unitCost")} <span className="text-xs text-sand-500">({c("optional")})</span>
          </label>
          <input className="input" id="unit_cost" name="unit_cost" inputMode="decimal" />
        </div>
        <div className="md:col-span-4">
          <label className="label" htmlFor="note">
            {t("note")} <span className="text-xs text-sand-500">({c("optional")})</span>
          </label>
          <input className="input" id="note" name="note" maxLength={200} />
        </div>
        <SubmitButton className="btn md:col-span-4">{t("submit")}</SubmitButton>
      </form>

      <section className="card">
        <h2 className="mb-1 font-display text-xl font-bold">{t("recent")}</h2>
        <MovementList
          locale={locale}
          unitLabel={(u) => c(`units.${u}`)}
          empty={d("noMovements")}
          rows={(recent ?? []).map((r) => ({
            id: r.id,
            qty: Number(r.qty),
            created_at: r.created_at,
            label: r.note ?? undefined,
            product: r.products as unknown as { name: string; unit: string } | null,
          }))}
        />
      </section>
    </div>
  );
}
