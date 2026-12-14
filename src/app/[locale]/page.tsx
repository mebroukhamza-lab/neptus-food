import {
  ArrowRight,
  BellRing,
  ChartColumn,
  ChefHat,
  CircleCheck,
  ClipboardCheck,
  Languages,
  MessageCircle,
  ShoppingBasket,
  Smartphone,
  Trash2,
  Users,
  WifiOff,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CircleHelp as CircleHelpIcon, Coffee as CoffeeIcon, CookingPot as CookingPotIcon, Milk as MilkIcon, Trash2 as Trash2Icon } from "lucide-react";
import { FoodAvatar } from "@/components/FoodAvatar";
import { FoodPattern } from "@/components/FoodPattern";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Logo";
import { fmtQty } from "@/lib/format";
import { starterPacks } from "@/lib/starter";
import { createClient } from "@/lib/supabase/server";

type Loc = "fr" | "en" | "ar";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { languages: { fr: "/fr", en: "/en", ar: "/ar" } },
    openGraph: { title: t("metaTitle"), description: t("metaDescription"), images: ["/icons/icon-512.png"] },
  };
}

/** Is someone signed in? Never fails the page if Supabase is unreachable. */
async function signedIn() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return !!user;
  } catch {
    return false;
  }
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  const c = await getTranslations({ locale, namespace: "common" });
  const loc = (["fr", "en", "ar"].includes(locale) ? locale : "fr") as Loc;
  const isIn = await signedIn();

  const signupHref = `/${locale}/login?mode=signup`;
  const loginHref = `/${locale}/login`;
  const appHref = `/${locale}/dashboard`;

  const { cafe, restaurant } = starterPacks;
  const preview = [
    { p: cafe[0], stock: 3, min: 10 },
    { p: restaurant[8], stock: 7, min: 10 },
    { p: cafe[1], stock: 4.5, min: 2 },
  ];

  const features = [
    { icon: BellRing, title: t("f1Title"), text: t("f1Text"), tone: "bg-ocean-100 text-ocean-600" },
    { icon: Trash2, title: t("f2Title"), text: t("f2Text"), tone: "bg-paprika-100 text-paprika-600" },
    { icon: ClipboardCheck, title: t("f3Title"), text: t("f3Text"), tone: "bg-saffron-100 text-saffron-600" },
    { icon: ShoppingBasket, title: t("f4Title"), text: t("f4Text"), tone: "bg-mint-100 text-mint-700" },
    { icon: ChefHat, title: t("f5Title"), text: t("f5Text"), tone: "bg-paprika-100 text-paprika-600" },
    { icon: ChartColumn, title: t("f6Title"), text: t("f6Text"), tone: "bg-ocean-100 text-ocean-600" },
  ];
  const extras = [
    { icon: Languages, text: t("extra1") },
    { icon: Smartphone, text: t("extra2") },
    { icon: Users, text: t("extra3") },
    { icon: WifiOff, text: t("extra4") },
  ];
  const pains = [
    { icon: Trash2Icon, text: t("pain1") },
    { icon: MilkIcon, text: t("pain2") },
    { icon: CircleHelpIcon, text: t("pain3") },
  ];
  const steps = [
    { title: t("step1Title"), text: t("step1Text") },
    { title: t("step2Title"), text: t("step2Text") },
    { title: t("step3Title"), text: t("step3Text") },
  ];
  const faq = [1, 2, 3, 4, 5].map((n) => ({ q: t(`q${n}`), a: t(`a${n}`) }));

  const primaryCta = (
    <a href={isIn ? appHref : signupHref} className="btn px-6 py-3.5 text-base">
      {isIn ? t("openApp") : t("cta")} <ArrowRight className="size-5 rtl:-scale-x-100" />
    </a>
  );

  return (
    <div className="min-h-screen bg-cream text-ink-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-navy/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-6">
          <a href={`/${locale}`} aria-label="Neptus Food">
            <Logo tone="light" size={36} />
          </a>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-white/70 md:flex">
            <a href="#features" className="hover:text-white">{t("navFeatures")}</a>
            <a href="#how" className="hover:text-white">{t("navHow")}</a>
            <a href="#faq" className="hover:text-white">{t("navFaq")}</a>
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden sm:block">
              <LanguageSwitcher current={locale} tone="light" />
            </span>
            {isIn ? (
              <a href={appHref} className="btn px-4 py-2 text-sm [--key-h:3px]">
                {t("openApp")}
              </a>
            ) : (
              <a href={loginHref} className="rounded-xl bg-white/10 px-4 py-2 text-sm font-bold text-white hover:bg-white/15">
                {t("login")}
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <FoodPattern rows={6} cols={8} />
        <div className="pointer-events-none absolute -end-40 -top-40 size-[560px] rounded-full bg-paprika-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-48 -start-32 size-[520px] rounded-full bg-ocean-500/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 pt-12 pb-20 md:px-6 lg:grid-cols-[1.15fr_1fr] lg:pt-20 lg:pb-28">
          <div className="flex flex-col items-start gap-6">
            <span className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-saffron-400 ring-1 ring-white/15">
              {t("badge")}
            </span>
            <h1 className="font-display text-5xl leading-[1.02] font-bold md:text-6xl lg:text-7xl">{t("title")}</h1>
            <p className="max-w-xl text-lg text-white/75 md:text-xl">{t("subtitle")}</p>
            <div className="flex flex-wrap items-center gap-3">
              {primaryCta}
              {!isIn && (
                <a href={loginHref} className="rounded-2xl px-5 py-3.5 font-bold text-white/85 ring-1 ring-white/20 hover:bg-white/10">
                  {t("ctaSecondary")}
                </a>
              )}
            </div>
            {!isIn && <p className="text-sm text-white/50">{t("ctaNote")}</p>}
            <span className="sm:hidden">
              <LanguageSwitcher current={locale} tone="light" />
            </span>
          </div>

          {/* App preview */}
          <div className="relative mx-auto w-full max-w-sm">
            <div className="rotate-[-2deg] rounded-[2rem] bg-cream p-4 text-ink-900 shadow-[0_40px_80px_-24px_rgb(0_0_0/0.6)] ring-8 ring-white/10 rtl:rotate-[2deg]">
              <div className="rounded-3xl bg-navy p-4 text-white">
                <p className="text-sm text-white/60">{t("previewHello")}</p>
                <p className="font-display text-xl font-bold">Café Atlas</p>
                <div className="mt-3 flex items-center gap-2 rounded-2xl bg-paprika-500 px-3 py-2 text-sm font-bold">
                  <BellRing className="size-4" /> {t("previewLow")}
                </div>
              </div>
              <ul className="mt-3 flex flex-col gap-2">
                {preview.map(({ p, stock, min }) => {
                  const low = stock <= min;
                  const pct = Math.min(100, (stock / (min * 2)) * 100);
                  return (
                    <li key={p.en} className="flex items-center gap-3 rounded-2xl bg-surface p-3 shadow-soft">
                      <FoodAvatar name={p[loc]} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2 text-sm">
                          <span className="truncate font-bold">{p[loc]}</span>
                          <span className={`shrink-0 font-bold ${low ? "text-paprika-600" : "text-mint-700"}`}>
                            <span dir="ltr">{fmtQty(locale, stock)}</span> {c(`units.${p.unit}`)}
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
            <div className="absolute -end-3 -bottom-5 flex rotate-[2deg] items-center gap-2 rounded-2xl bg-[#25d366] px-4 py-3 text-sm font-bold text-white shadow-lift sm:-end-8 rtl:rotate-[-2deg]">
              <MessageCircle className="size-5" /> {t("previewOrder")}
            </div>
          </div>
        </div>
      </section>

      {/* Pain points */}
      <section className="mx-auto max-w-6xl px-4 py-20 md:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-4xl font-bold md:text-5xl">{t("painTitle")}</h2>
          <p className="mt-3 text-lg text-sand-500">{t("painSubtitle")}</p>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {pains.map(({ icon: PainIcon, text }) => (
            <li key={text} className="flex items-start gap-4 rounded-3xl bg-surface p-6 shadow-soft ring-1 ring-sand-200/70">
              <PainIcon className="size-7 text-paprika-500" strokeWidth={1.8} aria-hidden />
              <p className="font-medium text-ink-800">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 bg-surface py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-4xl font-bold md:text-5xl">{t("featuresTitle")}</h2>
            <p className="mt-3 text-lg text-sand-500">{t("featuresSubtitle")}</p>
          </div>
          <ul className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text, tone }) => (
              <li key={title} className="rounded-3xl bg-cream p-6 ring-1 ring-sand-200/70 transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className={`icon-chip ${tone}`}>
                  <Icon className="size-5" strokeWidth={2.4} />
                </span>
                <h3 className="mt-4 font-display text-xl font-bold">{title}</h3>
                <p className="mt-1.5 text-sand-500">{text}</p>
              </li>
            ))}
          </ul>
          <ul className="mt-8 flex flex-wrap justify-center gap-3">
            {extras.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-sm font-semibold text-white">
                <Icon className="size-4 text-saffron-400" /> {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Starter lists */}
      <section className="mx-auto max-w-6xl px-4 py-20 md:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-4xl font-bold md:text-5xl">{t("starterTitle")}</h2>
          <p className="mt-3 text-lg text-sand-500">{t("starterSubtitle")}</p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            { label: t("starterCafe"), icon: CoffeeIcon, items: cafe },
            { label: t("starterResto"), icon: CookingPotIcon, items: restaurant },
          ].map(({ label, icon: StarterIcon, items }) => (
            <div key={label} className="rounded-3xl bg-surface p-6 shadow-soft ring-1 ring-sand-200/70">
              <h3 className="flex items-center gap-2 font-display text-2xl font-bold">
                <StarterIcon className="size-6 text-accent-500" strokeWidth={2} aria-hidden /> {label}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {items.slice(0, 12).map((p) => (
                  <li key={p.en} className="flex items-center gap-2 rounded-full bg-cream py-1 ps-1 pe-3 text-sm font-semibold ring-1 ring-sand-200/70">
                    <span className="scale-75">
                      <FoodAvatar name={p[loc]} size="sm" />
                    </span>
                    {p[loc]}
                  </li>
                ))}
                <li className="flex items-center rounded-full px-3 py-1 text-sm font-semibold text-sand-500">
                  <span dir="ltr">+{items.length - 12}</span>
                </li>
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative scroll-mt-20 overflow-hidden bg-navy py-20 text-white">
        <FoodPattern rows={4} cols={8} className="text-white/[0.04]" />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6">
          <h2 className="text-center font-display text-4xl font-bold md:text-5xl">{t("howTitle")}</h2>
          <ol className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
            {steps.map(({ title, text }, i) => (
              <li key={title} className="rounded-3xl bg-white/6 p-6 ring-1 ring-white/10">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-paprika-500 font-display text-xl font-bold" dir="ltr">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-display text-xl font-bold">{title}</h3>
                <p className="mt-1.5 text-white/65">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex justify-center">{primaryCta}</div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-20 md:px-6">
        <h2 className="text-center font-display text-4xl font-bold md:text-5xl">{t("faqTitle")}</h2>
        <div className="mt-10 flex flex-col gap-3">
          {faq.map(({ q, a }) => (
            <details key={q} className="group rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-sand-200/70">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold [&::-webkit-details-marker]:hidden">
                {q}
                <span className="text-2xl leading-none text-paprika-500 transition group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-3 text-sand-500">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final call to action */}
      <section className="px-4 pb-20 md:px-6">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-paprika-500 px-6 py-14 text-center text-white">
          <FoodPattern rows={3} cols={8} className="text-white/[0.08]" />
          <div className="relative flex flex-col items-center gap-4">
            <h2 className="max-w-2xl font-display text-4xl font-bold md:text-5xl">{t("finalTitle")}</h2>
            <p className="max-w-xl text-lg text-white/85">{t("finalText")}</p>
            <a
              href={isIn ? appHref : signupHref}
              className="mt-2 inline-flex items-center gap-2 rounded-2xl bg-surface px-6 py-3.5 font-bold text-paprika-600 shadow-lift hover:bg-cream"
            >
              <CircleCheck className="size-5" /> {isIn ? t("openApp") : t("cta")}
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-sand-200 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-sand-500 md:flex-row md:px-6">
          <Logo size={30} />
          <p>{t("footer")}</p>
          <p dir="ltr">© 2026 Neptus</p>
        </div>
      </footer>
    </div>
  );
}
