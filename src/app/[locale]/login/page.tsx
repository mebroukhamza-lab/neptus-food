import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { login, signup } from "@/lib/actions";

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
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand-900">{c("appName")}</h1>
          <p className="text-sm text-slate-500">{c("tagline")}</p>
        </div>
        <LanguageSwitcher current={locale} />
      </div>

      <form action={isSignup ? signup : login} className="card flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{isSignup ? t("signupTitle") : t("loginTitle")}</h2>
        <input type="hidden" name="locale" value={locale} />

        {error === "invalid" && <p className="text-sm text-red-600">{t("invalid")}</p>}
        {error === "signup" && <p className="text-sm text-red-600">{t("signupError")}</p>}
        {info === "check-email" && <p className="text-sm text-emerald-700">{t("checkEmail")}</p>}

        <div>
          <label className="label" htmlFor="email">{t("email")}</label>
          <input className="input" id="email" name="email" type="email" required autoComplete="email" dir="ltr" />
        </div>
        <div>
          <label className="label" htmlFor="password">{t("password")}</label>
          <input
            className="input"
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete={isSignup ? "new-password" : "current-password"}
            dir="ltr"
          />
        </div>
        <button className="btn" type="submit">{isSignup ? t("signup") : t("login")}</button>
      </form>

      <p className="text-center text-sm text-slate-600">
        {isSignup ? t("haveAccount") : t("noAccount")}{" "}
        <a className="font-semibold text-brand-600" href={`/${locale}/login${isSignup ? "" : "?mode=signup"}`}>
          {isSignup ? t("login") : t("signupTitle")}
        </a>
      </p>
    </main>
  );
}
