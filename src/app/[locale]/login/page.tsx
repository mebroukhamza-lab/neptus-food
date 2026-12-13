import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { AuthShell } from "@/components/AuthShell";
import { login, signup } from "@/lib/actions";
import { PasswordInput } from "@/components/PasswordInput";
import { SubmitButton } from "@/components/SubmitButton";

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ mode?: string; error?: string; info?: string }>;
}) {
  const { locale } = await params;
  const { mode, error, info } = await searchParams;
  const t = await getTranslations({ locale, namespace: "auth" });
  const c = await getTranslations({ locale, namespace: "common" });
  const isSignup = mode === "signup";

  return (
    <AuthShell locale={locale}>
      <p className="font-semibold text-paprika-600">{isSignup ? c("tagline") : t("welcome")}</p>
      <h2 className="mt-1 font-display text-3xl font-bold text-ink-900">
        {isSignup ? t("signupTitle") : t("loginTitle")}
      </h2>

      <form action={isSignup ? signup : login} className="mt-8 flex flex-col gap-5">
        <input type="hidden" name="locale" value={locale} />

        {error === "invalid" && <Alert tone="error">{t("invalid")}</Alert>}
        {error === "signup" && <Alert tone="error">{t("signupError")}</Alert>}
        {error === "exists" && (
          <Alert tone="error">
            {t("errExists")}{" "}
            <a className="underline" href={`/${locale}/login`}>{t("login")}</a>
          </Alert>
        )}
        {error === "weak" && <Alert tone="error">{t("errWeak")}</Alert>}
        {error === "rate" && <Alert tone="error">{t("errRate")}</Alert>}
        {error === "email" && <Alert tone="error">{t("errEmail")}</Alert>}
        {info === "check-email" && <Alert tone="ok">{t("checkEmail")}</Alert>}

        <div>
          <label className="label" htmlFor="email">{t("email")}</label>
          <input className="input" id="email" name="email" type="email" required autoComplete="email" dir="ltr" />
        </div>
        <div>
          <label className="label" htmlFor="password">{t("password")}</label>
          <PasswordInput
            showLabel={t("showPassword")}
            hideLabel={t("hidePassword")}
            className="input"
            id="password"
            name="password"
            required
            minLength={6}
            autoComplete={isSignup ? "new-password" : "current-password"}
            dir="ltr"
          />
        </div>
        {!isSignup && (
          <a className="-mt-2 self-end text-sm font-semibold text-ocean-600 hover:underline" href={`/${locale}/forgot`}>
            {t("forgot")}
          </a>
        )}
        <SubmitButton className="btn mt-2 w-full">{isSignup ? t("signup") : t("login")}</SubmitButton>
      </form>

      <p className="mt-8 text-center text-sand-500">
        {isSignup ? t("haveAccount") : t("noAccount")}{" "}
        <a className="font-bold text-ocean-600 hover:underline" href={`/${locale}/login${isSignup ? "" : "?mode=signup"}`}>
          {isSignup ? t("login") : t("signupTitle")}
        </a>
      </p>
    </AuthShell>
  );
}

function Alert({ tone, children }: { tone: "ok" | "error"; children: ReactNode }) {
  return (
    <p
      className={`rounded-2xl px-4 py-3 text-sm font-semibold ${
        tone === "ok" ? "bg-mint-50 text-mint-700" : "bg-paprika-50 text-paprika-700"
      }`}
    >
      {children}
    </p>
  );
}
