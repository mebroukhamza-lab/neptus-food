import { Crown, KeyRound, MessageCircle, RefreshCw, Save, UserMinus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import { AppearanceSettings } from "@/components/AppearanceSettings";
import { isTheme, THEME_COOKIE } from "@/lib/theme";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { isMissingSchema, SetupNeeded } from "@/components/SetupNeeded";
import { regenerateCode, removeMember, updateBusiness } from "@/lib/actions";
import { getContext } from "@/lib/context";
import { fmtDate } from "@/lib/format";
import { SubmitButton } from "@/components/SubmitButton";

export default async function SettingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { locale } = await params;
  const { ok, error } = await searchParams;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "settings" });
  const c = await getTranslations({ locale, namespace: "common" });
  const isOwner = ctx.role === "owner";
  const saved = (await cookies()).get(THEME_COOKIE)?.value;
  const theme = isTheme(saved) ? saved : "system";

  const [{ data: business, error: bizError }, { data: members }] = await Promise.all([
    ctx.supabase.from("businesses").select("name, join_code").eq("id", ctx.businessId).single(),
    ctx.supabase.rpc("list_members", { b: ctx.businessId }),
  ]);
  if (isMissingSchema(bizError)) return <SetupNeeded locale={locale} />;
  const code = (business?.join_code as string | undefined) ?? "";
  const shareLink = `https://wa.me/?text=${encodeURIComponent(t("shareText", { business: ctx.businessName, code }))}`;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader section="settings" title={t("title")} subtitle={t("help")} />
      <Notice ok={ok} error={error === "logo" ? undefined : error} okText={c("saved")} errorText={c("error")} />
      {!isOwner && (
        <p className="rounded-2xl bg-saffron-100 px-4 py-3 text-sm font-semibold text-saffron-600">{t("ownerOnly")}</p>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Business */}
        <section className="card flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold">{t("business")}</h2>
          <form action={updateBusiness} className="flex flex-col gap-3">
            <input type="hidden" name="locale" value={locale} />
            <div>
              <label className="label" htmlFor="name">{t("businessName")}</label>
              <input className="input" id="name" name="name" required maxLength={80} defaultValue={ctx.businessName} disabled={!isOwner} />
            </div>
            {isOwner && (
              <SubmitButton className="btn">
                <Save className="size-5" /> {c("save")}
              </SubmitButton>
            )}
          </form>

          <div className="mt-2 border-t border-sand-100 pt-4">
            <h3 className="mb-2 font-display text-lg font-bold">{t("account")}</h3>
            <p className="mb-3 text-sm text-sand-500" dir="ltr">{ctx.user.email}</p>
            <a className="btn-secondary" href={`/${locale}/reset-password`}>
              <KeyRound className="size-5" /> {t("changePassword")}
            </a>
          </div>
        </section>

        {/* Team */}
        <section className="card flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold">{t("teamTitle")}</h2>
          <p className="text-sm text-sand-500">{t("teamHelp")}</p>

          <div className="flex flex-col items-center gap-3 rounded-2xl bg-navy p-5 text-white">
            <p className="text-xs font-bold tracking-widest text-white/50 uppercase">{t("code")}</p>
            <p className="font-mono text-4xl font-bold tracking-[0.35em] text-saffron-400" dir="ltr">{code}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <a className="btn-whatsapp px-4 py-2 text-sm" href={shareLink} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="size-4" /> {t("shareCode")}
              </a>
              {isOwner && (
                <form action={regenerateCode}>
                  <input type="hidden" name="locale" value={locale} />
                  <SubmitButton
                    className="inline-flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15"
                    title={t("regenerateHelp")}
                  >
                    <RefreshCw className="size-4" /> {t("regenerate")}
                  </SubmitButton>
                </form>
              )}
            </div>
          </div>

          <h3 className="font-display text-lg font-bold">{t("members")}</h3>
          <ul className="divide-y divide-sand-100">
            {((members ?? []) as { user_id: string; email: string; role: string; created_at: string }[]).map((m) => (
              <li key={m.user_id} className="flex items-center gap-3 py-3">
                <span
                  className={`icon-chip size-10 rounded-xl font-bold ${
                    m.role === "owner" ? "bg-saffron-100 text-saffron-600" : "bg-ocean-100 text-ocean-600"
                  }`}
                >
                  {m.role === "owner" ? <Crown className="size-5" /> : m.email.slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold" dir="ltr">
                    {m.email}
                    {m.user_id === ctx.user.id && <span className="text-sand-500"> ({t("you")})</span>}
                  </span>
                  <span className="block text-xs text-sand-500">
                    {m.role === "owner" ? t("owner") : t("manager")} · {fmtDate(locale, m.created_at)}
                  </span>
                </span>
                {isOwner && m.role !== "owner" && (
                  <form action={removeMember}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="user_id" value={m.user_id} />
                    <SubmitButton
                      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-sand-500 hover:bg-paprika-50 hover:text-paprika-600"
                    >
                      <UserMinus className="size-4" /> {t("remove")}
                    </SubmitButton>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <AppearanceSettings
        locale={locale}
        theme={theme}
        accent={ctx.accent}
        logoUrl={ctx.logoUrl}
        isOwner={isOwner}
        brandingReady={ctx.brandingReady}
        logoError={error === "logo"}
      />
    </div>
  );
}
