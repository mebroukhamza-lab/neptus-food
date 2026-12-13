import { getTranslations } from "next-intl/server";
import { Notice } from "@/components/Notice";
import { addSupplier } from "@/lib/actions";
import { getContext } from "@/lib/context";

export default async function SuppliersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { locale } = await params;
  const { ok, error } = await searchParams;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "suppliers" });
  const c = await getTranslations({ locale, namespace: "common" });

  const { data: suppliers } = await ctx.supabase
    .from("suppliers")
    .select("id, name, whatsapp")
    .eq("business_id", ctx.businessId)
    .order("name");

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <Notice ok={ok} error={error} okText={c("saved")} errorText={c("error")} />

      <form action={addSupplier} className="card grid gap-3 md:grid-cols-3 md:items-end">
        <input type="hidden" name="locale" value={locale} />
        <div>
          <label className="label" htmlFor="name">{t("name")}</label>
          <input className="input" id="name" name="name" required maxLength={80} />
        </div>
        <div>
          <label className="label" htmlFor="whatsapp">{t("whatsapp")}</label>
          <input className="input" id="whatsapp" name="whatsapp" inputMode="tel" placeholder="212612345678" dir="ltr" />
          <p className="mt-1 text-xs text-slate-500">{t("whatsappHelp")}</p>
        </div>
        <button className="btn" type="submit">{t("add")}</button>
      </form>

      <section className="card">
        {(suppliers ?? []).length === 0 ? (
          <p className="text-slate-500">{t("empty")}</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {(suppliers ?? []).map((s) => (
              <li key={s.id} className="flex justify-between py-2">
                <span className="font-medium">{s.name}</span>
                <span className="text-slate-500" dir="ltr">{s.whatsapp ? `+${s.whatsapp}` : "—"}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
