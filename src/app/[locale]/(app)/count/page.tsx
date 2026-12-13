import { ClipboardCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { FoodAvatar } from "@/components/FoodAvatar";
import { FoodPattern } from "@/components/FoodPattern";
import { PageHeader } from "@/components/PageHeader";
import { Notice } from "@/components/Notice";
import { saveCount } from "@/lib/actions";
import { getContext, getStock } from "@/lib/context";
import { fmtMoney, fmtQty } from "@/lib/format";
import { SubmitButton } from "@/components/SubmitButton";

export default async function CountPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ batch?: string; error?: string }>;
}) {
  const { locale } = await params;
  const { batch, error } = await searchParams;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "count" });
  const c = await getTranslations({ locale, namespace: "common" });

  const stock = await getStock(ctx);

  // Differences recorded by the count that was just saved
  let result: { id: string; qty: number; name: string; unit: string; unit_cost: number }[] | null = null;
  if (batch) {
    const { data } = await ctx.supabase
      .from("stock_movements")
      .select("id, qty, products(name, unit, unit_cost)")
      .eq("business_id", ctx.businessId)
      .eq("type", "adjust")
      .eq("note", batch);
    result = (data ?? []).map((r) => {
      const p = r.products as unknown as { name: string; unit: string; unit_cost: number };
      return { id: r.id, qty: Number(r.qty), name: p.name, unit: p.unit, unit_cost: Number(p.unit_cost) };
    });
  }
  const missingValue = (result ?? []).reduce((s, r) => s + (r.qty < 0 ? -r.qty * r.unit_cost : 0), 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader section="count" title={t("title")} subtitle={t("help")} />
      <Notice error={error} okText="" errorText={c("error")} />

      {result && (
        <section
          className={`relative overflow-hidden rounded-3xl p-5 md:p-6 ${
            missingValue > 0 ? "bg-navy text-white" : "bg-mint-50 text-ink-900"
          }`}
        >
          {missingValue > 0 && <FoodPattern className="text-white/[0.05]" rows={2} cols={8} />}
          <div className="relative flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className={`text-sm font-semibold ${missingValue > 0 ? "text-white/60" : "text-mint-700"}`}>
                {t("resultTitle")}
              </p>
              {missingValue > 0 ? (
                <p className="mt-1 font-display text-3xl font-bold">
                  {t("missingValue")}:{" "}
                  <span className="text-saffron-400" dir="ltr">{fmtMoney(locale, missingValue, c("currency"))}</span>
                </p>
              ) : (
                result.length === 0 && <p className="mt-1 font-display text-2xl font-bold">👨‍🍳 {t("noDiff")}</p>
              )}
            </div>
          </div>
          {result.length > 0 && (
            <ul className="relative mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {result.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center gap-3 rounded-2xl bg-surface p-3 text-ink-900"
                >
                  <FoodAvatar name={r.name} size="sm" />
                  <span className="min-w-0 flex-1 truncate font-semibold">{r.name}</span>
                  <span className={`shrink-0 text-sm font-bold ${r.qty < 0 ? "text-paprika-600" : "text-mint-700"}`}>
                    {r.qty < 0 ? t("missing") : t("extra")}{" "}
                    <span dir="ltr">{fmtQty(locale, Math.abs(r.qty))}</span> {c(`units.${r.unit}`)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <form action={saveCount} className="flex flex-col gap-3">
        <input type="hidden" name="locale" value={locale} />
        <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {stock.map((p) => (
            <li key={p.product_id} className="flex items-center gap-3 rounded-2xl border border-sand-200/70 bg-surface p-3 shadow-soft">
              <FoodAvatar name={p.name} />
              <label htmlFor={`counted_${p.product_id}`} className="min-w-0 flex-1">
                <span className="block truncate font-bold text-ink-900">{p.name}</span>
                <span className="block text-xs text-sand-500">
                  {t("expected")}: <span dir="ltr">{fmtQty(locale, p.stock)}</span> {c(`units.${p.unit}`)}
                </span>
              </label>
              <div className="flex shrink-0 items-center gap-1.5">
                <input
                  className="input w-20 px-2 py-2 text-center text-lg font-bold sm:w-24"
                  id={`counted_${p.product_id}`}
                  name={`counted_${p.product_id}`}
                  inputMode="decimal"
                  placeholder="—"
                  dir="ltr"
                />
                <span className="w-9 truncate text-xs font-semibold text-sand-500">{c(`units.${p.unit}`)}</span>
              </div>
            </li>
          ))}
        </ul>
        {stock.length > 0 && (
          <div className="sticky bottom-24 z-10 lg:bottom-6">
            <SubmitButton className="btn w-full py-4 text-lg shadow-lift">
              <ClipboardCheck className="size-5" strokeWidth={2.4} /> {t("submit")}
            </SubmitButton>
          </div>
        )}
      </form>
    </div>
  );
}
