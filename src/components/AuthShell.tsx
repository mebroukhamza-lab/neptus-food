import { BellRing, MessageCircle, TrendingDown } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

/** Split screen: navy brand panel with the pitch, and the form on cream. */
export async function AuthShell({ locale, children }: { locale: string; children: ReactNode }) {
  const t = await getTranslations({ locale, namespace: "auth" });

  const pitches = [
    { icon: BellRing, text: t("pitch1"), tone: "bg-saffron-400 text-ink-900" },
    { icon: TrendingDown, text: t("pitch2"), tone: "bg-paprika-500 text-white" },
    { icon: MessageCircle, text: t("pitch3"), tone: "bg-mint-600 text-white" },
  ];

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section className="bg-spice relative hidden overflow-hidden bg-ink-900 p-12 text-white lg:flex lg:flex-col">
        {/* warm glow behind the planet, like a sunset over the ocean */}
        <div className="pointer-events-none absolute -end-40 -top-40 size-[520px] rounded-full bg-paprika-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-48 -start-32 size-[480px] rounded-full bg-ocean-500/30 blur-3xl" />

        <div className="relative">
          <Logo tone="light" size={48} />
        </div>

        <div className="relative my-auto max-w-lg">
          <h1 className="font-display text-5xl leading-[1.1] font-extrabold tracking-tight">{t("headline")}</h1>
          <ul className="mt-10 flex flex-col gap-4">
            {pitches.map(({ icon: Icon, text, tone }) => (
              <li key={text} className="flex items-center gap-4 rounded-2xl bg-white/6 p-3 ring-1 ring-white/10">
                <span className={`icon-chip ${tone}`}>
                  <Icon className="size-5" strokeWidth={2.4} />
                </span>
                <span className="text-lg font-semibold text-white/90">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-white/50">{t("madeIn")}</p>
      </section>

      <section className="flex flex-col p-6 md:p-10">
        <div className="flex items-center justify-between">
          <span className="lg:invisible">
            <Logo size={36} />
          </span>
          <LanguageSwitcher current={locale} />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">{children}</div>
      </section>
    </div>
  );
}
