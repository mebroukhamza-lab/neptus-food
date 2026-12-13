import { Store, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { createBusiness, joinBusiness } from "@/lib/actions";
import { createClient } from "@/lib/supabase/server";
import { SubmitButton } from "@/components/SubmitButton";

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
      <h2 className="font-display text-3xl font-bold text-ink-900">{t("title")}</h2>
      <p className="mt-1 text-sand-500">{t("subtitle")}</p>

      {/* Create a new business */}
      <form action={createBusiness} className="mt-8 flex flex-col gap-4">
        <input type="hidden" name="locale" value={locale} />
        <div className="flex items-center gap-3">
          <span className="icon-chip size-10 rounded-xl bg-paprika-100 text-paprika-600">
            <Store className="size-5" strokeWidth={2.2} />
          </span>
          <h3 className="font-display text-xl font-bold">{t("createTitle")}</h3>
        </div>
        {error === "1" && (
          <p className="rounded-2xl bg-paprika-50 px-4 py-3 text-sm font-semibold text-paprika-700">{c("error")}</p>
        )}
        <div>
          <label className="label" htmlFor="name">{t("businessName")}</label>
          <input className="input" id="name" name="name" required maxLength={80} placeholder={t("placeholder")} />
        </div>
        <SubmitButton className="btn w-full">{t("create")}</SubmitButton>
      </form>

      <div className="my-8 flex items-center gap-3 text-sm font-semibold text-sand-500">
        <span className="h-px flex-1 bg-sand-200" /> {t("or")} <span className="h-px flex-1 bg-sand-200" />
      </div>

      {/* Join an existing team with a code */}
      <form action={joinBusiness} className="flex flex-col gap-4 rounded-3xl bg-surface p-5 shadow-soft ring-1 ring-sand-200/70">
        <input type="hidden" name="locale" value={locale} />
        <div className="flex items-center gap-3">
          <span className="icon-chip size-10 rounded-xl bg-ocean-100 text-ocean-600">
            <Users className="size-5" strokeWidth={2.2} />
          </span>
          <div>
            <h3 className="font-display text-xl font-bold">{t("joinTitle")}</h3>
            <p className="text-sm text-sand-500">{t("joinHelp")}</p>
          </div>
        </div>
        {error === "code" && (
          <p className="rounded-2xl bg-paprika-50 px-4 py-3 text-sm font-semibold text-paprika-700">{t("badCode")}</p>
        )}
        <div className="flex gap-2">
          <input
            className="input text-center font-mono text-lg font-bold tracking-[0.3em] uppercase"
            name="code"
            required
            maxLength={6}
            minLength={6}
            placeholder="ABC234"
            aria-label={t("code")}
            autoComplete="off"
            dir="ltr"
          />
          <SubmitButton className="btn-secondary shrink-0">{t("join")}</SubmitButton>
        </div>
      </form>
    </AuthShell>
  );
}
