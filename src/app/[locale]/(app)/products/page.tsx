import { Archive, Coffee, Plus, UtensilsCrossed } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/MovementList";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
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
    <div className="flex flex-col gap-6">
      <PageHeader section="products" title={t("title")} subtitle={t("help")} />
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
        <button className="btn md:col-span-6" type="submit">
          <Plus className="size-5" strokeWidth={2.6} /> {t("add")}
        </button>
      </form>

      {stock.length === 0 && (
        <section className="rounded-3xl border-2 border-dashed border-saffron-400/60 bg-saffron-100/50 p-5">
          <h2 className="font-display text-lg font-extrabold text-ink-900">{t("starterTitle")}</h2>
          <p className="text-sm text-sand-500">{t("starterNote")}</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {(
              [
                { pack: "cafe", icon: Coffee, title: t("starterCafe"), help: t("starterCafeHelp"), tone: "bg-saffron-400 text-ink-900" },
                { pack: "restaurant", icon: UtensilsCrossed, title: t("starterResto"), help: t("starterRestoHelp"), tone: "bg-paprika-500 text-white" },
              ] as const
            ).map(({ pack, icon: Icon, title, help, tone }) => (
              <form
                key={pack}
                action={addStarterProducts}
                className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-soft"
              >
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="pack" value={pack} />
                <span className={`icon-chip ${tone}`}>
                  <Icon className="size-5" strokeWidth={2.4} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-ink-900">{title}</p>
                  <p className="truncate text-sm text-sand-500">{help}</p>
                </div>
                <button className="btn shrink-0 px-4 py-2 text-sm" type="submit">
                  <Plus className="size-4" strokeWidth={2.6} /> {c("add")}
                </button>
              </form>
            ))}
          </div>
        </section>
      )}

      <section className="card overflow-x-auto">
        {stock.length === 0 ? (
          <EmptyState text={t("empty")} />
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
                  <td className="font-semibold text-ink-900">
                    {p.name} {isLow(p) && <span className="badge-low ms-1">{t("low")}</span>}
                  </td>
                  <td className={`font-bold ${isLow(p) ? "text-paprika-600" : "text-ink-900"}`}>
                    <span dir="ltr">{fmtQty(locale, p.stock)}</span>{" "}
                    <span className="text-xs font-semibold text-sand-500">{c(`units.${p.unit}`)}</span>
                  </td>
                  <td>{fmtQty(locale, p.min_level)}</td>
                  <td>{fmtMoney(locale, p.unit_cost, c("currency"))}</td>
                  <td>{p.supplier_id ? supplierName.get(p.supplier_id) : "—"}</td>
                  <td className="text-end">
                    <form action={archiveProduct}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="product_id" value={p.product_id} />
                      <button
                        className="rounded-lg p-1.5 text-sand-500 transition hover:bg-paprika-50 hover:text-paprika-600"
                        type="submit"
                        title={t("archive")}
                        aria-label={`${t("archive")}: ${p.name}`}
                      >
                        <Archive className="size-4" />
                      </button>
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
