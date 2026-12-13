import { CircleAlert, LockKeyhole } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { updatePassword } from "@/lib/actions";
import { createClient } from "@/lib/supabase/server";
import { PasswordInput } from "@/components/PasswordInput";
import { SubmitButton } from "@/components/SubmitButton";

/** Reached from the reset email (signed in by /auth/callback) or from Settings. */
export default async function ResetPasswordPage({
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
  if (!user) redirect(`/${locale}/forgot?error=invalid`);

  const t = await getTranslations({ locale, namespace: "auth" });
  const c = await getTranslations({ locale, namespace: "common" });

  return (
    <AuthShell locale={locale}>
      <span className="icon-chip size-14 bg-mint-100 text-mint-700">
        <LockKeyhole className="size-7" strokeWidth={2.2} />
      </span>
      <h2 className="mt-5 font-display text-3xl font-bold text-ink-900">{t("newPasswordTitle")}</h2>
      <p className="mt-1 text-sand-500" dir="ltr">{user.email}</p>

      <form action={updatePassword} className="mt-8 flex flex-col gap-5">
        <input type="hidden" name="locale" value={locale} />
        {error && (
          <p className="flex items-start gap-2 rounded-2xl bg-paprika-50 px-4 py-3 text-sm font-semibold text-paprika-700">
            <CircleAlert className="size-5 shrink-0" /> {c("error")}
          </p>
        )}
        <div>
          <label className="label" htmlFor="password">{t("newPassword")}</label>
          <PasswordInput
            showLabel={t("showPassword")}
            hideLabel={t("hidePassword")}
            className="input"
            id="password"
            name="password"
            required
            minLength={6}
            autoComplete="new-password"
            dir="ltr"
          />
        </div>
        <SubmitButton className="btn w-full">{t("updatePassword")}</SubmitButton>
      </form>
    </AuthShell>
  );
}
