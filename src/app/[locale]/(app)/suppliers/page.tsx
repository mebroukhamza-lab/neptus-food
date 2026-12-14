import { MessageCircle, Pencil } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/MovementList";
import { PageHeader } from "@/components/PageHeader";
import { Notice } from "@/components/Notice";
import { addSupplier } from "@/lib/actions";
import { getContext } from "@/lib/context";
import { SubmitButton } from "@/components/SubmitButton";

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
    <div className="flex flex-col gap-6">
      <PageHeader section="suppliers" title={t("title")} subtitle={t("help")} />
      <Notice ok={ok} error={error} okText={c("saved")} errorText={c("error")} />

      <form action={addSupplier} className="card grid grid-cols-1 gap-3 md:grid-cols-3 md:items-end">
        <input type="hidden" name="locale" value={locale} />
        <div>
          <label className="label" htmlFor="name">{t("name")}</label>
          <input className="input" id="name" name="name" required maxLength={80} />
        </div>
        <div>
          <label className="label" htmlFor="whatsapp">{t("whatsapp")}</label>
          <input className="input" id="whatsapp" name="whatsapp" inputMode="tel" placeholder="212612345678" dir="ltr" />
          <p className="mt-1 text-xs text-sand-500">{t("whatsappHelp")}</p>
        </div>
        <SubmitButton className="btn">{t("add")}</SubmitButton>
      </form>

      <section className="card">
        {(suppliers ?? []).length === 0 ? (
          <EmptyState text={t("empty")} hint={t("emptyHint")} emoji={["🚚", "📦", "📞"]} />
        ) : (
          <ul className="divide-y divide-sand-100">
            {(suppliers ?? []).map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-3">
                <span className="icon-chip size-10 rounded-xl bg-sand-100 font-display font-bold text-ink-700">
                  {s.name.slice(0, 1).toUpperCase()}
                </span>
                <a href={`/${locale}/suppliers/${s.id}`} className="flex-1 font-semibold hover:text-accent-600">
                  {s.name}
                </a>
                {s.whatsapp ? (
                  <span className="badge-ok gap-1" dir="ltr">
                    <MessageCircle className="size-3.5" /> +{s.whatsapp}
                  </span>
                ) : (
                  <span className="text-sand-500">—</span>
                )}
                <a
                  href={`/${locale}/suppliers/${s.id}`}
                  className="rounded-lg p-1.5 text-sand-500 transition hover:bg-ocean-50 hover:text-ocean-600"
                  title={c("edit")}
                  aria-label={`${c("edit")}: ${s.name}`}
                >
                  <Pencil className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
