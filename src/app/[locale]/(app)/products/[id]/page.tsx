import { ArrowLeft, Save } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { FoodAvatar } from "@/components/FoodAvatar";
import { Notice } from "@/components/Notice";
import { updateProduct } from "@/lib/actions";
import { getContext } from "@/lib/context";
import { fmtQty } from "@/lib/format";
import { SubmitButton } from "@/components/SubmitButton";

const UNITS = ["kg", "g", "l", "ml", "piece", "pack"] as const;

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale, id } = await params;
  const { error } = await searchParams;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "products" });
  const c = await getTranslations({ locale, namespace: "common" });

  const [{ data: p }, { data: suppliers }] = await Promise.all([
    ctx.supabase
      .from("product_stock")
      .select("product_id, name, unit, min_level, unit_cost, supplier_id, stock")
      .eq("business_id", ctx.businessId)
      .eq("product_id", id)
      .maybeSingle(),
    ctx.supabase.from("suppliers").select("id, name").eq("business_id", ctx.businessId).order("name"),
  ]);
  if (!p) notFound();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <a href={`/${locale}/products`} className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-sand-500 hover:text-ink-800">
        <ArrowLeft className="size-4 rtl:-scale-x-100" /> {c("back")}
      </a>

      <header className="flex items-center gap-4">
        <FoodAvatar name={p.name} size="lg" />
        <div>
          <p className="text-sm font-semibold text-sand-500">{t("editTitle")}</p>
          <h1 className="font-display text-3xl font-bold text-ink-900">{p.name}</h1>
          <p className="text-sm text-sand-500">
            {t("stock")}: <span dir="ltr">{fmtQty(locale, Number(p.stock))}</span> {c(`units.${p.unit}`)}
          </p>
        </div>
      </header>

      <Notice error={error} okText="" errorText={c("error")} />

      <form action={updateProduct} className="card grid grid-cols-1 gap-4 md:grid-cols-2">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="product_id" value={p.product_id} />
        <div className="md:col-span-2">
          <label className="label" htmlFor="name">{t("name")}</label>
          <input className="input" id="name" name="name" required maxLength={80} defaultValue={p.name} />
        </div>
        <div>
          <label className="label" htmlFor="unit">{t("unit")}</label>
          <select className="input" id="unit" name="unit" defaultValue={p.unit}>
            {UNITS.map((u) => (
              <option key={u} value={u}>{c(`units.${u}`)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="supplier_id">{t("supplier")}</label>
          <select className="input" id="supplier_id" name="supplier_id" defaultValue={p.supplier_id ?? ""}>
            <option value="">{c("noSupplier")}</option>
            {(suppliers ?? []).map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="min_level">{t("minLevel")}</label>
          <input className="input" id="min_level" name="min_level" inputMode="decimal" defaultValue={String(Number(p.min_level))} dir="ltr" />
        </div>
        <div>
          <label className="label" htmlFor="unit_cost">{t("unitCost")} ({c("currency")})</label>
          <input className="input" id="unit_cost" name="unit_cost" inputMode="decimal" defaultValue={String(Number(p.unit_cost))} dir="ltr" />
        </div>
        <SubmitButton className="btn md:col-span-2">
          <Save className="size-5" /> {t("saveChanges")}
        </SubmitButton>
      </form>
    </div>
  );
}
