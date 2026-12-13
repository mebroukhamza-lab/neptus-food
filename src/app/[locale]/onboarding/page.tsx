import { Store } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { createBusiness } from "@/lib/actions";
import { createClient } from "@/lib/supabase/server";

export default async function OnboardingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/login`);

  const { data: existing } = await supabase
    .from("business_members")
    .select("business_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (existing) redirect(`/${locale}/dashboard`);

  const t = await getTranslations({ locale, namespace: "onboarding" });
  const c = await getTranslations({ locale, namespace: "common" });

  return (
    <AuthShell locale={locale}>
      <span className="icon-chip size-14 bg-paprika-100 text-paprika-600">
        <Store className="size-7" strokeWidth={2.2} />
      </span>
      <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-ink-900">{t("title")}</h2>
      <p className="mt-1 text-sand-500">{t("subtitle")}</p>

      <form action={createBusiness} className="mt-8 flex flex-col gap-5">
        <input type="hidden" name="locale" value={locale} />
        {error && (
          <p className="rounded-2xl bg-paprika-50 px-4 py-3 text-sm font-semibold text-paprika-700">{c("error")}</p>
        )}
        <div>
          <label className="label" htmlFor="name">{t("businessName")}</label>
          <input className="input" id="name" name="name" required maxLength={80} placeholder={t("placeholder")} />
        </div>
        <button className="btn w-full" type="submit">{t("create")}</button>
      </form>
    </AuthShell>
  );
}
