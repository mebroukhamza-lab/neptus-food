import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/Logo";
import { LandingFooter } from "@/components/landing/LandingFooter";

/** A plain landing styled page (legal pages, 404) with a way back home. */
export async function SimplePage({ locale, children }: { locale: string; children: ReactNode }) {
  const t = await getTranslations({ locale, namespace: "landing" });
  return (
    <div className="landing flex min-h-screen flex-col">
      <a
        href="#main"
        className="button-sm sr-only z-[60] rounded-lg bg-ink-900 px-3 py-2 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t("skip")}
      </a>
      <header className="flex justify-center px-4 pt-4">
        <nav className="flex items-center gap-4 rounded-2xl border border-sand-200 bg-white/75 py-2 ps-3 pe-2 backdrop-blur-xl">
          <a href={`/${locale}`} aria-label="Neptus Food" className="rounded-lg">
            <Logo size={32} />
          </a>
          <a href={`/${locale}`} className="lp-btn-ghost button-sm">
            <ArrowLeft size={16} weight="bold" className="rtl:-scale-x-100" aria-hidden /> {t("backHome")}
          </a>
        </nav>
      </header>
      <main id="main" className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        {children}
      </main>
      <LandingFooter locale={locale} text={t("footer")} privacy={t("privacy")} terms={t("terms")} />
    </div>
  );
}
