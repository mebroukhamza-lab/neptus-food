import { readFile } from "node:fs/promises";
import path from "node:path";
import { Check, ImageUp, Monitor, Moon, Sun, Trash2 } from "lucide-react";
import { CopyButton } from "./CopyButton";
import { getTranslations } from "next-intl/server";
import { removeLogo, setAccent, setTheme, uploadLogo } from "@/lib/actions";
import { ACCENTS, type Accent, type Theme } from "@/lib/theme";
import { SubmitButton } from "./SubmitButton";

const ACCENT_LABEL: Record<Accent, string> = {
  paprika: "accentPaprika",
  olive: "accentOlive",
  ocean: "accentOcean",
  plum: "accentPlum",
  amber: "accentAmber",
  teal: "accentTeal",
};

/** Settings → Appearance: light/dark for this device, team color and logo for the owner. */
export async function AppearanceSettings({
  locale,
  theme,
  accent,
  logoUrl,
  isOwner,
  brandingReady,
  logoError,
}: {
  locale: string;
  theme: Theme;
  accent: string;
  logoUrl: string | null;
  isOwner: boolean;
  brandingReady: boolean;
  logoError: boolean;
}) {
  const t = await getTranslations({ locale, namespace: "settings" });
  const s = await getTranslations({ locale, namespace: "setup" });
  // Until migration 0003 has run, offer its SQL ready to paste in Supabase
  const setupSql =
    isOwner && !brandingReady
      ? await readFile(path.join(process.cwd(), "supabase/migrations/0003_branding.sql"), "utf8").catch(() => null)
      : null;

  const themes = [
    { value: "system", label: t("themeSystem"), icon: Monitor },
    { value: "light", label: t("themeLight"), icon: Sun },
    { value: "dark", label: t("themeDark"), icon: Moon },
  ] as const;

  return (
    <section id="appearance" className="card flex scroll-mt-24 flex-col gap-6">
      <div>
        <h2 className="font-display text-xl font-bold">{t("appearance")}</h2>
        <p className="text-sm text-sand-500">{t("appearanceHelp")}</p>
      </div>

      {/* Light / dark, saved on this device */}
      <form action={setTheme}>
        <input type="hidden" name="locale" value={locale} />
        <p className="label">{t("theme")}</p>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t("theme")}>
          {themes.map(({ value, label, icon: Icon }) => {
            const on = theme === value;
            return (
              <button
                key={value}
                type="submit"
                name="theme"
                value={value}
                role="radio"
                aria-checked={on}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-sm font-semibold transition ${
                  on
                    ? "border-accent-500 bg-accent-50 text-accent-700 ring-2 ring-accent-500/30"
                    : "border-sand-200 text-ink-800 hover:bg-sand-100"
                }`}
              >
                <Icon className="size-5" />
                {label}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-xs text-sand-500">
          {t("themeSystem")} : {t("themeSystemHelp")}
        </p>
      </form>

      {isOwner && !brandingReady && (
        <div className="flex flex-col items-start gap-3 rounded-2xl bg-saffron-100 px-4 py-3">
          <p className="text-sm font-semibold text-saffron-600">{t("brandingSetup")}</p>
          {setupSql && <CopyButton text={setupSql} label={s("copy")} done={s("copied")} />}
        </div>
      )}

      {isOwner && brandingReady && (
        <>
          {/* Team color */}
          <form action={setAccent}>
            <input type="hidden" name="locale" value={locale} />
            <p className="label">{t("accent")}</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6" role="radiogroup" aria-label={t("accent")}>
              {(Object.keys(ACCENTS) as Accent[]).map((key) => {
                const on = accent === key;
                return (
                  <button
                    key={key}
                    type="submit"
                    name="accent"
                    value={key}
                    role="radio"
                    aria-checked={on}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2 text-xs font-semibold transition ${
                      on ? "border-ink-900 ring-2 ring-ink-900/20" : "border-sand-200 hover:bg-sand-100"
                    }`}
                  >
                    <span
                      className="flex size-9 items-center justify-center rounded-full text-white shadow-soft"
                      style={{ backgroundColor: ACCENTS[key] }}
                    >
                      {on && <Check className="size-5" strokeWidth={3} />}
                    </span>
                    {t(ACCENT_LABEL[key])}
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-xs text-sand-500">{t("accentHelp")}</p>
          </form>

          {/* Logo */}
          <div>
            <p className="label">{t("logo")}</p>
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white ring-1 ring-sand-200">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- logo from Supabase Storage
                  <img src={logoUrl} alt={t("logo")} className="size-full object-contain p-1.5" />
                ) : (
                  <ImageUp className="size-7 text-sand-500" />
                )}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <form action={uploadLogo} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="locale" value={locale} />
                  <input
                    type="file"
                    name="logo"
                    accept="image/png,image/jpeg,image/webp"
                    required
                    aria-label={t("logo")}
                    className="max-w-full text-sm text-sand-500 file:me-3 file:rounded-xl file:border-0 file:bg-sand-100 file:px-3 file:py-2 file:font-semibold file:text-ink-800 hover:file:bg-sand-200"
                  />
                  <SubmitButton className="btn-secondary px-4 py-2 text-sm">
                    <ImageUp className="size-4" /> {t("logoUpload")}
                  </SubmitButton>
                </form>
                {logoUrl && (
                  <form action={removeLogo}>
                    <input type="hidden" name="locale" value={locale} />
                    <SubmitButton className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-sand-500 hover:bg-paprika-50 hover:text-paprika-600">
                      <Trash2 className="size-4" /> {t("logoRemove")}
                    </SubmitButton>
                  </form>
                )}
              </div>
            </div>
            <p className={`mt-1.5 text-xs ${logoError ? "font-semibold text-paprika-600" : "text-sand-500"}`}>
              {logoError ? t("logoError") : t("logoHelp")}
            </p>
          </div>
        </>
      )}
    </section>
  );
}
