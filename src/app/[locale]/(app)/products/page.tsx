import { getTranslations } from "next-intl/server";
import { Notice } from "@/components/Notice";
import { addProduct, addStarterProducts, archiveProduct } from "@/lib/actions";
import { getContext, getStock, isLow } from "@/lib/context";
import { fmtMoney, fmtQty } from "@/lib/format";

const UNITS = ["kg", "g", "l", "ml", "piece", "pack"] as const;

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { locale } = await params;
  const { ok, error } = await searchParams;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "products" });
  const c = await getTranslations({ locale, namespace: "common" });

  const [stock, { data: suppliers }] = await Promise.all([
    getStock(ctx),
    ctx.supabase.from("suppliers").select("id, name").eq("business_id", ctx.businessId).order("name"),
  ]);
  const supplierName = new Map((suppliers ?? []).map((s) => [s.id as string, s.name as string]));

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <Notice ok={ok} error={error} okText={c("saved")} errorText={c("error")} />

      <form action={addProduct} className="card grid gap-3 md:grid-cols-6 md:items-end">
        <input type="hidden" name="locale" value={locale} />
        <div className="md:col-span-2">
          <label className="label" htmlFor="name">{t("name")}</label>
          <input className="input" id="name" name="name" required maxLength={80} />
        </div>
        <div>
          <label className="label" htmlFor="unit">{t("unit")}</label>
          <select className="input" id="unit" name="unit" defaultValue="piece">
            {UNITS.map((u) => (
              <option key={u} value={u}>{c(`units.${u}`)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="min_level">{t("minLevel")}</label>
          <input className="input" id="min_level" name="min_level" inputMode="decimal" placeholder="0" />
        </div>
        <div>
          <label className="label" htmlFor="unit_cost">{t("unitCost")}</label>
          <input className="input" id="unit_cost" name="unit_cost" inputMode="decimal" placeholder="0" />
        </div>
        <div>
          <label className="label" htmlFor="supplier_id">{t("supplier")}</label>
          <select className="input" id="supplier_id" name="supplier_id" defaultValue="">
            <option value="">{c("noSupplier")}</option>
            {(suppliers ?? []).map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <button className="btn md:col-span-6" type="submit">{t("add")}</button>
      </form>

      {stock.length === 0 && (
        <form action={addStarterProducts} className="card flex flex-col items-start gap-2 border-dashed">
          <input type="hidden" name="locale" value={locale} />
          <p className="text-sm text-slate-600">{t("starterHelp")}</p>
          <button className="btn-secondary" type="submit">☕ {t("starter")}</button>
        </form>
      )}

      <section className="card overflow-x-auto">
        {stock.length === 0 ? (
          <p className="text-slate-500">{t("empty")}</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>{t("name")}</th>
                <th>{t("stock")}</th>
                <th>{t("minLevel")}</th>
                <th>{t("unitCost")}</th>
                <th>{t("supplier")}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {stock.map((p) => (
                <tr key={p.product_id}>
                  <td className="font-medium">
                    {p.name} {isLow(p) && <span className="badge-low">{t("low")}</span>}
                  </td>
                  <td>{fmtQty(locale, p.stock)} {c(`units.${p.unit}`)}</td>
                  <td>{fmtQty(locale, p.min_level)}</td>
                  <td>{fmtMoney(locale, p.unit_cost, c("currency"))}</td>
                  <td>{p.supplier_id ? supplierName.get(p.supplier_id) : "—"}</td>
                  <td className="text-end">
                    <form action={archiveProduct}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="product_id" value={p.product_id} />
                      <button className="text-xs text-slate-400 hover:text-red-600" type="submit">{t("archive")}</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
