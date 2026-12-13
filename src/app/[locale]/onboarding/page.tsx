import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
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
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-900">{t("title")}</h1>
        <p className="text-slate-500">{t("subtitle")}</p>
      </div>
      <form action={createBusiness} className="card flex flex-col gap-4">
        <input type="hidden" name="locale" value={locale} />
        {error && <p className="text-sm text-red-600">{c("error")}</p>}
        <div>
          <label className="label" htmlFor="name">{t("businessName")}</label>
          <input className="input" id="name" name="name" required maxLength={80} />
        </div>
        <button className="btn" type="submit">{t("create")}</button>
      </form>
    </main>
  );
}
