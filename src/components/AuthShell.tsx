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
      <section className="relative hidden overflow-hidden bg-navy p-12 text-white lg:flex lg:flex-col xl:p-16">
        <FoodPattern rows={7} cols={6} />

        <div className="relative">
          <Logo tone="light" size={36} />
        </div>

        <div className="relative my-auto flex flex-col gap-10 py-10">
          <h1 className="max-w-xl font-display text-5xl leading-[1.05] font-medium xl:text-6xl">{t("headline")}</h1>

          {/* Product preview card */}
          <div className="relative max-w-md">
            <div className="rounded-2xl bg-surface p-5 text-ink-900 shadow-[0_8px_24px_rgb(0_0_0/0.25)]">
              <p className="mb-3 text-xs font-medium text-sand-500">{t("previewTitle")}</p>
              <ul className="flex flex-col gap-3">
                {sample.map(({ p, stock, min }) => {
                  const low = stock <= min;
                  const pct = Math.min(100, (stock / (min * 2)) * 100);
                  return (
                    <li key={p.en} className="flex items-center gap-3">
                      <FoodAvatar name={p[loc]} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2 text-sm">
                          <span className="truncate font-medium">{p[loc]}</span>
                          <span className={`shrink-0 font-medium ${low ? "text-paprika-600" : "text-mint-700"}`}>
                            <span className="num" dir="ltr">{stock}</span> <span className="text-sand-500">{c(`units.${p.unit}`)}</span>
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sand-100">
                          <div
                            className={`h-full rounded-full ${low ? "bg-paprika-500" : "bg-mint-600"}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="absolute -end-4 -bottom-5 flex items-center gap-2 rounded-xl bg-mint-600 px-3 py-2 text-sm font-medium text-white shadow-[0_8px_24px_rgb(0_0_0/0.25)]">
              <CircleCheck className="size-4" strokeWidth={1.5} /> {t("previewToast")}
            </div>
          </div>

          <ul className="flex flex-col gap-2.5">
            {pitches.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/80">
                <span className="flex size-8 items-center justify-center rounded-lg bg-white/8 text-white/60">
                  <Icon className="size-4" strokeWidth={1.5} />
                </span>
                <span>{text}</span>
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
