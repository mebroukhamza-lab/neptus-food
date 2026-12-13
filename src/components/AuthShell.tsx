import { BellRing, CircleCheck, MessageCircle, TrendingDown } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { starterPacks } from "@/lib/starter";
import { FoodAvatar } from "./FoodAvatar";
import { FoodPattern } from "./FoodPattern";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

type Loc = "fr" | "en" | "ar";

/** Split screen: navy brand panel with a live-looking product preview, and the form on cream. */
export async function AuthShell({ locale, children }: { locale: string; children: ReactNode }) {
  const t = await getTranslations({ locale, namespace: "auth" });
  const c = await getTranslations({ locale, namespace: "common" });
  const loc = (["fr", "en", "ar"].includes(locale) ? locale : "fr") as Loc;

  const { cafe, restaurant } = starterPacks;
  const sample = [
    { p: cafe[0], stock: 3, min: 10 }, // milk: low
    { p: restaurant[8], stock: 7, min: 10 }, // tomatoes: getting low
    { p: cafe[1], stock: 4.5, min: 2 }, // coffee: fine
  ];

  const pitches = [
    { icon: BellRing, text: t("pitch1") },
    { icon: TrendingDown, text: t("pitch2") },
    { icon: MessageCircle, text: t("pitch3") },
  ];

  return (
    <div className="grid grid-cols-1 min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-ink-900 p-12 text-white lg:flex lg:flex-col xl:p-16">
        <FoodPattern rows={7} cols={6} />
        <div className="pointer-events-none absolute -end-32 -top-32 size-[520px] rounded-full bg-paprika-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -start-24 size-[460px] rounded-full bg-ocean-500/30 blur-3xl" />

        <div className="relative">
          <Logo tone="light" size={48} />
        </div>

        <div className="relative my-auto flex flex-col gap-10 py-10">
          <h1 className="max-w-xl font-display text-5xl leading-[1.05] font-bold xl:text-6xl">{t("headline")}</h1>

          {/* Product preview card */}
          <div className="relative max-w-md">
            <div className="rotate-[-1.5deg] rounded-3xl bg-white p-5 text-ink-900 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.5)] rtl:rotate-[1.5deg]">
              <p className="mb-3 text-xs font-bold tracking-wider text-sand-500 uppercase">{t("previewTitle")}</p>
              <ul className="flex flex-col gap-3">
                {sample.map(({ p, stock, min }) => {
                  const low = stock <= min;
                  const pct = Math.min(100, (stock / (min * 2)) * 100);
                  return (
                    <li key={p.en} className="flex items-center gap-3">
                      <FoodAvatar name={p[loc]} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2 text-sm">
                          <span className="truncate font-bold">{p[loc]}</span>
                          <span className={`shrink-0 font-bold ${low ? "text-paprika-600" : "text-mint-700"}`}>
                            <span dir="ltr">{stock}</span> {c(`units.${p.unit}`)}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sand-100">
                          <div
                            className={`h-full rounded-full ${low ? "bg-gradient-to-r from-paprika-500 to-saffron-400" : "bg-mint-600"}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="absolute -end-6 -bottom-6 flex rotate-[2deg] items-center gap-2 rounded-2xl bg-mint-600 px-4 py-3 text-sm font-bold text-white shadow-lift rtl:rotate-[-2deg]">
              <CircleCheck className="size-5" /> {t("previewToast")}
            </div>
          </div>

          <ul className="flex flex-col gap-2.5">
            {pitches.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/85">
                <span className="flex size-8 items-center justify-center rounded-xl bg-white/10 text-saffron-400">
                  <Icon className="size-4" strokeWidth={2.4} />
                </span>
                <span className="font-medium">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-white/45">{t("madeIn")}</p>
      </section>

      <section className="relative flex flex-col p-6 md:p-10">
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
