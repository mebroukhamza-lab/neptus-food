import { CircleAlert, CircleCheck, KeyRound } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/components/AuthShell";
import { requestPasswordReset } from "@/lib/actions";
import { SubmitButton } from "@/components/SubmitButton";

export default async function ForgotPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const { locale } = await params;
  const { sent, error } = await searchParams;
  const t = await getTranslations({ locale, namespace: "auth" });

  return (
    <AuthShell locale={locale}>
      <span className="icon-chip size-14 bg-saffron-100 text-saffron-600">
        <KeyRound className="size-7" strokeWidth={2.2} />
      </span>
      <h2 className="mt-5 font-display text-3xl font-bold text-ink-900">{t("forgotTitle")}</h2>
      <p className="mt-1 text-sand-500">{t("forgotHelp")}</p>

      <form action={requestPasswordReset} className="mt-8 flex flex-col gap-5">
        <input type="hidden" name="locale" value={locale} />
        {sent && (
          <p className="flex items-start gap-2 rounded-2xl bg-mint-50 px-4 py-3 text-sm font-semibold text-mint-700">
            <CircleCheck className="size-5 shrink-0" /> {t("linkSent")}
          </p>
        )}
        {error && (
          <p className="flex items-start gap-2 rounded-2xl bg-paprika-50 px-4 py-3 text-sm font-semibold text-paprika-700">
            <CircleAlert className="size-5 shrink-0" /> {t("linkInvalid")}
          </p>
        )}
        <div>
          <label className="label" htmlFor="email">{t("email")}</label>
          <input className="input" id="email" name="email" type="email" required autoComplete="email" dir="ltr" />
        </div>
        <SubmitButton className="btn w-full">{t("sendLink")}</SubmitButton>
      </form>

      <p className="mt-8 text-center">
        <a className="font-bold text-ocean-600 hover:underline" href={`/${locale}/login`}>
          {t("login")}
        </a>
      </p>
    </AuthShell>
  );
}
