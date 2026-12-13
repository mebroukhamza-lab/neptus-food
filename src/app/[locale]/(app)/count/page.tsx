import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/PageHeader";
import { Notice } from "@/components/Notice";
import { saveCount } from "@/lib/actions";
import { getContext, getStock } from "@/lib/context";
import { fmtMoney, fmtQty } from "@/lib/format";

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
        <section className="card border-ocean-100 bg-ocean-50">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold">{t("resultTitle")}</h2>
            {missingValue > 0 && (
              <span className="text-sm">
                {t("missingValue")}:{" "}
                <strong className="text-paprika-600">{fmtMoney(locale, missingValue, c("currency"))}</strong>
              </span>
            )}
          </div>
          {result.length === 0 ? (
            <p className="text-mint-700">✓ {t("noDiff")}</p>
          ) : (
            <ul className="divide-y divide-ocean-100">
              {result.map((r) => (
                <li key={r.id} className="flex justify-between py-2">
                  <span>{r.name}</span>
                  <span className={r.qty < 0 ? "font-semibold text-paprika-600" : "font-semibold text-mint-700"}>
                    {r.qty < 0 ? t("missing") : t("extra")}{" "}
                    <span dir="ltr">{fmtQty(locale, Math.abs(r.qty))}</span> {c(`units.${r.unit}`)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <form action={saveCount} className="card overflow-x-auto">
        <input type="hidden" name="locale" value={locale} />
        <table className="table">
          <thead>
            <tr>
              <th>{t("product")}</th>
              <th>{t("expected")}</th>
              <th className="w-36">{t("counted")}</th>
            </tr>
          </thead>
          <tbody>
            {stock.map((p) => (
              <tr key={p.product_id}>
                <td className="font-medium">{p.name}</td>
                <td className="text-sand-500">
                  {fmtQty(locale, p.stock)} {c(`units.${p.unit}`)}
                </td>
                <td>
                  <input
                    className="input py-1.5"
                    name={`counted_${p.product_id}`}
                    inputMode="decimal"
                    aria-label={`${t("counted")}: ${p.name}`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {stock.length > 0 && (
          <button className="btn mt-4 w-full" type="submit">{t("submit")}</button>
        )}
      </form>
    </div>
  );
}
