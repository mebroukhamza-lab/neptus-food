import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/PageHeader";
import { MovementList } from "@/components/MovementList";
import { Notice } from "@/components/Notice";
import { SaveStamp } from "@/components/SaveStamp";
import { recordWaste } from "@/lib/actions";
import { getContext, getStock } from "@/lib/context";
import { fmtQty } from "@/lib/format";
import { fmtMoney } from "@/lib/format";
import { SubmitButton } from "@/components/SubmitButton";
import { productEmoji } from "@/lib/emoji";

const REASONS = ["expired", "spoiled", "broken", "staff", "other"] as const;

export default async function WastePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ok?: string; error?: string; p?: string; q?: string }>;
}) {
  const { locale } = await params;
  const { ok, error, p: savedId, q: savedQty } = await searchParams;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "waste" });
  const c = await getTranslations({ locale, namespace: "common" });
  const d = await getTranslations({ locale, namespace: "dashboard" });

  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
  const [stock, { data: recent }] = await Promise.all([
    getStock(ctx),
    ctx.supabase
      .from("stock_movements")
      .select("id, qty, reason, created_at, products(name, unit, unit_cost)")
      .eq("business_id", ctx.businessId)
      .eq("type", "waste")
      .gte("created_at", weekAgo)
      .order("created_at", { ascending: false }),
  ]);

  const rows = (recent ?? []).map((r) => ({
    id: r.id as string,
    qty: Number(r.qty),
    created_at: r.created_at as string,
    reason: r.reason as string | null,
    product: r.products as unknown as { name: string; unit: string; unit_cost: number } | null,
  }));
  const weekValue = rows.reduce((s, r) => s + -r.qty * Number(r.product?.unit_cost ?? 0), 0);

  // Product just saved, for the stamp
  const saved = ok && savedId && Number(savedQty) > 0 ? stock.find((s) => s.product_id === savedId) : undefined;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader section="waste" title={t("title")} subtitle={t("help")} />
      {saved ? (
        <SaveStamp
          kind="waste"
          title={c("stampWaste")}
          amount={`−${fmtQty(locale, Number(savedQty))} ${c(`units.${saved.unit}`)}`}
          product={saved.name}
        />
      ) : (
        <Notice ok={ok} error={error} okText={c("saved")} errorText={c("error")} />
      )}

      <form action={recordWaste} className="card grid grid-cols-1 gap-3 md:grid-cols-4 md:items-end">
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
          <label className="label" htmlFor="reason">{t("reason")}</label>
          <select className="input" id="reason" name="reason" defaultValue="expired">
            {REASONS.map((r) => (
              <option key={r} value={r}>{t(`reasons.${r}`)}</option>
            ))}
          </select>
        </div>
        <SubmitButton className="btn md:col-span-4">{t("submit")}</SubmitButton>
      </form>

      <section className="card">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{t("weekTotal")}</h2>
          <span className="text-lg font-bold text-paprika-600">{fmtMoney(locale, weekValue, c("currency"))}</span>
        </div>
        <MovementList
          locale={locale}
          unitLabel={(u) => c(`units.${u}`)}
          empty={d("noMovements")}
          rows={rows.map((r) => ({
            ...r,
            label: r.reason && (REASONS as readonly string[]).includes(r.reason) ? t(`reasons.${r.reason}`) : undefined,
          }))}
        />
      </section>
    </div>
  );
}
