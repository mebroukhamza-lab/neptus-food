import { ArrowLeft, Save, Trash2 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Notice } from "@/components/Notice";
import { deleteSupplier, updateSupplier } from "@/lib/actions";
import { getContext } from "@/lib/context";
import { SubmitButton } from "@/components/SubmitButton";

export default async function EditSupplierPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale, id } = await params;
  const { error } = await searchParams;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "suppliers" });
  const c = await getTranslations({ locale, namespace: "common" });

  const { data: s } = await ctx.supabase
    .from("suppliers")
    .select("id, name, whatsapp")
    .eq("business_id", ctx.businessId)
    .eq("id", id)
    .maybeSingle();
  if (!s) notFound();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <a href={`/${locale}/suppliers`} className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-sand-500 hover:text-ink-800">
        <ArrowLeft className="size-4 rtl:-scale-x-100" /> {c("back")}
      </a>

      <header className="flex items-center gap-4">
        <span className="icon-chip size-14 rounded-2xl bg-sand-100 font-display text-2xl font-bold text-ink-700">
          {s.name.slice(0, 1).toUpperCase()}
        </span>
        <div>
          <p className="text-sm font-semibold text-sand-500">{t("editTitle")}</p>
          <h1 className="font-display text-3xl font-bold text-ink-900">{s.name}</h1>
        </div>
      </header>

      <Notice error={error} okText="" errorText={c("error")} />

      <form action={updateSupplier} className="card grid grid-cols-1 gap-4">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="supplier_id" value={s.id} />
        <div>
          <label className="label" htmlFor="name">{t("name")}</label>
          <input className="input" id="name" name="name" required maxLength={80} defaultValue={s.name} />
        </div>
        <div>
          <label className="label" htmlFor="whatsapp">{t("whatsapp")}</label>
          <input className="input" id="whatsapp" name="whatsapp" inputMode="tel" defaultValue={s.whatsapp ?? ""} placeholder="212612345678" dir="ltr" />
          <p className="mt-1 text-xs text-sand-500">{t("whatsappHelp")}</p>
        </div>
        <SubmitButton className="btn">
          <Save className="size-5" /> {c("save")}
        </SubmitButton>
      </form>

      <form action={deleteSupplier} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-paprika-100 bg-paprika-50 p-4">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="supplier_id" value={s.id} />
        <p className="text-sm text-paprika-700">{t("deleteConfirm")}</p>
        <SubmitButton className="inline-flex items-center gap-2 rounded-xl bg-surface px-4 py-2 text-sm font-bold text-paprika-600 ring-1 ring-paprika-100 hover:bg-paprika-100">
          <Trash2 className="size-4" /> {c("delete")}
        </SubmitButton>
      </form>
    </div>
  );
}
