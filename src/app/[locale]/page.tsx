import {
  ArrowRight,
  BellRinging,
  Calculator,
  ChefHat,
  CheckCircle,
  Coffee,
  CookingPot,
  CreditCard,
  DeviceMobile,
  Gift,
  Plus,
  ShieldCheck,
  Translate,
  Trash,
  UsersThree,
  WarningCircle,
  WhatsappLogo,
  WifiSlash,
} from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FoodAvatar } from "@/components/FoodAvatar";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { Reveal } from "@/components/landing/Reveal";
import { TaglineReveal } from "@/components/landing/TaglineReveal";
import { HeroVisual } from "@/components/landing/HeroVisual";
import { TiltCard } from "@/components/landing/TiltCard";
import { productEmoji } from "@/lib/emoji";
import { fmtQty } from "@/lib/format";
import { starterPacks } from "@/lib/starter";
import { createClient } from "@/lib/supabase/server";

type Loc = "fr" | "en" | "ar";
const SITE = "https://neptus-food.vercel.app";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "landing" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    metadataBase: new URL(SITE),
    alternates: { canonical: `/${locale}`, languages: { fr: "/fr", en: "/en", ar: "/ar" } },
    openGraph: {
      title: t("metaTitle"),
      description: t("metaDescription"),
      url: `/${locale}`,
      siteName: "Neptus Food",
      locale,
      type: "website",
      images: [{ url: "/icons/icon-512.png", width: 512, height: 512, alt: "Neptus Food" }],
    },
    twitter: { card: "summary", title: t("metaTitle"), description: t("metaDescription"), images: ["/icons/icon-512.png"] },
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

/** A heading whose lines break where the thought breaks ("\n" in the text). */
function Lines({ text }: { text: string }) {
  return text.split("\n").map((line, i) => (
    <span key={i} className="block">
      {line}
    </span>
  ));
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "landing" });
  const c = await getTranslations({ locale, namespace: "common" });
  const loc = (["fr", "en", "ar"].includes(locale) ? locale : "fr") as Loc;
  const isIn = await signedIn();

  const ctaHref = isIn ? `/${locale}/dashboard` : `/${locale}/login?mode=signup`;
  const ctaLabel = isIn ? t("openApp") : t("cta");
  const navAction = isIn ? { href: `/${locale}/dashboard`, label: t("openApp") } : { href: `/${locale}/login`, label: t("login") };

  const { cafe, restaurant } = starterPacks;
  const preview = [
    { p: cafe[0], stock: 3, min: 10 },
    { p: restaurant[8], stock: 7, min: 10 },
    { p: cafe[1], stock: 4.5, min: 2 },
    { p: cafe[6], stock: 12, min: 10 },
    { p: restaurant[0], stock: 1.5, min: 3 },
  ];

  const productRows = (
    <ul className="flex flex-col gap-2">
      {preview.map(({ p, stock, min }) => {
        const low = stock <= min;
        const pct = Math.min(100, (stock / (min * 2)) * 100);
        return (
          <li key={p.en} className="flex items-center gap-3 rounded-xl border border-sand-200 bg-surface p-3">
            <FoodAvatar name={p[loc]} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="body-4 truncate">{p[loc]}</span>
                <span className={`body-4 shrink-0 ${low ? "text-paprika-600" : "text-mint-700"}`}>
                  <span dir="ltr">{fmtQty(locale, stock)}</span> {c(`units.${p.unit}`)}
                </span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-sand-100">
                <div
                  className={`h-full origin-left rounded-full rtl:origin-right ${low ? "bg-paprika-500" : "bg-mint-600"}`}
                  style={{ transform: `scaleX(${pct / 100})` }}
                />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );

  const problems = [1, 2, 3].map((n) => ({ pain: t(`pain${n}`), fix: t(`fix${n}`) }));
  const benefits = [
    { icon: Trash, title: t("b1Title"), text: t("b1Text") },
    { icon: BellRinging, title: t("b2Title"), text: t("b2Text") },
    { icon: WhatsappLogo, title: t("b3Title"), text: t("b3Text") },
    { icon: Calculator, title: t("b4Title"), text: t("b4Text") },
    { icon: ChefHat, title: t("b5Title"), text: t("b5Text") },
  ];
  const extras = [
    { icon: Translate, text: t("extra1") },
    { icon: DeviceMobile, text: t("extra2") },
    { icon: UsersThree, text: t("extra3") },
    { icon: WifiSlash, text: t("extra4") },
  ];
  const steps = [1, 2, 3].map((n) => ({ title: t(`step${n}Title`), text: t(`step${n}Text`) }));
  const risks = [
    { icon: Gift, title: t("risk1Title"), text: t("risk1Text") },
    { icon: CreditCard, title: t("risk2Title"), text: t("risk2Text") },
    { icon: ShieldCheck, title: t("risk3Title"), text: t("risk3Text") },
  ];
  // q6 "How much does it cost?": add the price here once it is decided ({{price}})
  const faq = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ q: t(`q${n}`), a: t(`a${n}`) }));

  // Social proof: shown only once real testimonials exist ({{testimonial}}).
  // Shape: { quote: string; name: string; place: string }
  const testimonials: { quote: string; name: string; place: string }[] = [];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  const cta = (
    <a href={ctaHref} className="lp-btn button-md">
      {ctaLabel}
      <ArrowRight size={18} weight="bold" className="rtl:-scale-x-100" aria-hidden />
    </a>
  );

  return (
    <div className="landing min-h-screen overflow-x-clip">
      <a
        href="#main"
        className="button-sm sr-only z-[60] rounded-lg bg-ink-900 px-3 py-2 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t("skip")}
      </a>

      <LandingNav
        home={`/${locale}`}
        links={[
          { href: "#benefits", label: t("navBenefits") },
          { href: "#how", label: t("navHow") },
          { href: "#faq", label: t("navFaq") },
        ]}
        action={navAction}
        languages={<LanguageSwitcher current={locale} />}
        menuLabel={t("menu")}
        closeLabel={t("close")}
      />

      <main id="main">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 pt-32 pb-20 lg:grid-cols-[1fr_1fr] lg:pt-40 lg:pb-24">
          <div className="flex flex-col items-start gap-6">
            <p className="caption-1 rounded-full border border-sand-200 bg-surface px-3 py-1 text-ink-800">{t("eyebrow")}</p>
            <h1 className="lp-hero-title heading-3 sm:heading-2 max-w-[680px]">
              <Lines text={t("title")} />
            </h1>
            <p className="body-3 max-w-[680px] text-sand-500 md:text-lg md:leading-7">{t("subtitle")}</p>
            <div className="flex flex-col items-start gap-3">
              {cta}
              {!isIn && <p className="caption-4 text-sand-500">{t("proof")}</p>}
            </div>
          </div>

          {/* App preview: 3D phone once WebGL is ready, flat card before that */}
          <HeroVisual
            label={t("previewAlt")}
            rtl={locale === "ar"}
            screen={{
              hello: t("previewHello"),
              place: "Café Atlas",
              rtl: locale === "ar",
              rows: preview.map(({ p, stock, min }) => ({
                emoji: productEmoji(p[loc]),
                name: p[loc],
                qty: `${fmtQty(locale, stock)} ${c(`units.${p.unit}`)}`,
                low: stock <= min,
                pct: Math.min(100, (stock / (min * 2)) * 100),
              })),
            }}
            alert={t("previewLow")}
            badge={t("previewOrder")}
            fallback={
              <div className="relative w-full max-w-sm">
                <div className="rounded-3xl border border-sand-200 bg-cream p-3 shadow-[0_32px_64px_-32px_rgb(13_29_66/0.35)]">
                  <div className="rounded-xl bg-navy p-4 text-white">
                    <p className="caption-4 text-white/60">{t("previewHello")}</p>
                    <p className="heading-6">Café Atlas</p>
                    <p className="body-4 mt-3 flex items-center gap-2 rounded-lg bg-paprika-500 px-3 py-2">
                      <BellRinging size={16} weight="bold" aria-hidden /> {t("previewLow")}
                    </p>
                  </div>
                  <div className="mt-3">{productRows}</div>
                </div>
                <p className="body-4 absolute -end-2 -bottom-6 flex items-center gap-2 rounded-xl bg-[#1f8f4e] px-3 py-2 text-white shadow-lg sm:-end-8">
                  <WhatsappLogo size={20} weight="fill" aria-hidden /> {t("previewOrder")}
                </p>
              </div>
            }
          />
        </section>

        {/* Problem to solution */}
        <section className="px-6 py-20 md:py-24">
          <Reveal className="mx-auto max-w-5xl">
            <div className="mx-auto max-w-[680px] text-center">
              <h2 className="heading-4 md:heading-3">{t("problemTitle")}</h2>
              <p className="body-3 mt-3 text-sand-500">{t("problemText")}</p>
            </div>
            <div className="mt-12 overflow-hidden rounded-2xl border border-sand-200 bg-surface">
              <div className="caption-3 hidden grid-cols-2 border-b border-sand-200 text-sand-500 md:grid">
                <p className="px-6 py-3">{t("problemLabel")}</p>
                <p className="px-6 py-3">{t("solutionLabel")}</p>
              </div>
              <ul>
                {problems.map(({ pain, fix }, i) => (
                  <li key={i} className={`grid grid-cols-1 md:grid-cols-2 ${i > 0 ? "border-t border-sand-200" : ""}`}>
                    <p className="body-6 flex items-start gap-3 px-6 pt-6 pb-3 text-ink-800 md:py-6">
                      <WarningCircle size={20} className="mt-px shrink-0 text-paprika-500" aria-hidden />
                      {pain}
                    </p>
                    <p className="body-4 flex items-start gap-3 px-6 pt-3 pb-6 text-ink-900 md:py-6">
                      <CheckCircle size={20} weight="fill" className="mt-px shrink-0 text-mint-600" aria-hidden />
                      {fix}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </section>

        {/* Tagline */}
        <section className="px-6 py-24 md:py-24" aria-label={t("tagline").replace(/\n/g, " ")}>
          <TaglineReveal text={t("tagline")} />
        </section>

        {/* Benefits */}
        <section id="benefits" className="scroll-mt-24 px-6 py-20 md:py-24">
          <div className="mx-auto max-w-6xl">
            <Reveal className="mx-auto max-w-[680px] text-center">
              <h2 className="heading-4 md:heading-3">{t("benefitsTitle")}</h2>
              <p className="body-3 mt-3 text-sand-500">{t("benefitsText")}</p>
            </Reveal>
            <Reveal>
              <ul className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-6">
                {benefits.map(({ icon: Icon, title, text }, i) => (
                  <TiltCard key={title} className={`rounded-2xl border border-sand-200 bg-surface p-6 ${i < 2 ? "md:col-span-3" : "md:col-span-2"}`}>
                    <span className="flex size-10 items-center justify-center rounded-lg bg-paprika-50 text-paprika-600">
                      <Icon size={22} aria-hidden />
                    </span>
                    <h3 className="title-2 mt-4 text-ink-900">{title}</h3>
                    <p className="body-6 mt-2 text-sand-500">{text}</p>
                  </TiltCard>
                ))}
              </ul>
              <ul className="mt-6 flex flex-wrap justify-center gap-2">
                {extras.map(({ icon: Icon, text }) => (
                  <li key={text} className="caption-1 flex items-center gap-2 rounded-full border border-sand-200 bg-surface px-3 py-2 text-ink-800">
                    <Icon size={16} className="text-ink-700" aria-hidden /> {text}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-24 px-6 py-20 md:py-24">
          <Reveal className="mx-auto max-w-6xl">
            <h2 className="heading-4 md:heading-3 text-center">{t("howTitle")}</h2>
            <ol className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
              {steps.map(({ title, text }, i) => (
                <li key={title} className="rounded-2xl border border-sand-200 bg-surface p-6">
                  <span className="heading-6 flex size-10 items-center justify-center rounded-lg bg-ink-900 text-white" dir="ltr">
                    {i + 1}
                  </span>
                  <h3 className="title-2 mt-4">{title}</h3>
                  <p className="body-6 mt-2 text-sand-500">{text}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </section>

        {/* Starter lists */}
        <section className="px-6 py-20 md:py-24">
          <Reveal className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-[680px] text-center">
              <h2 className="heading-4 md:heading-3">{t("starterTitle")}</h2>
              <p className="body-3 mt-3 text-sand-500">{t("starterSubtitle")}</p>
            </div>
            <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
              {[
                { label: t("starterCafe"), icon: Coffee, items: cafe },
                { label: t("starterResto"), icon: CookingPot, items: restaurant },
              ].map(({ label, icon: Icon, items }) => (
                <div key={label} className="rounded-2xl border border-sand-200 bg-surface p-6">
                  <h3 className="heading-6 flex items-center gap-2">
                    <Icon size={24} className="text-paprika-500" aria-hidden /> {label}
                  </h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {items.slice(0, 12).map((p) => (
                      <li key={p.en} className="caption-1 flex items-center gap-2 rounded-full border border-sand-200 bg-cream py-1 ps-1 pe-3">
                        <span className="flex size-6 items-center justify-center text-base leading-none" aria-hidden>
                          {productEmoji(p[loc])}
                        </span>
                        {p[loc]}
                      </li>
                    ))}
                    <li className="caption-1 flex items-center gap-1 rounded-full px-3 py-1 text-sand-500">
                      <Plus size={12} weight="bold" aria-hidden />
                      {t("starterMore", { n: items.length - 12 })}
                    </li>
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Social proof: only once real testimonials are provided */}
        {testimonials.length > 0 && (
          <section className="px-6 py-20 md:py-24">
            <ul className="mx-auto grid max-w-6xl grid-cols-1 gap-4 md:grid-cols-3">
              {testimonials.map((q) => (
                <li key={q.name} className="rounded-2xl border border-sand-200 bg-surface p-6">
                  <blockquote className="body-3">{q.quote}</blockquote>
                  <p className="title-4 mt-4">{q.name}</p>
                  <p className="caption-4 text-sand-500">{q.place}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 px-6 py-20 md:py-24">
          <Reveal className="mx-auto max-w-3xl">
            <h2 className="heading-4 md:heading-3 text-center">{t("faqTitle")}</h2>
            <div className="mt-12 flex flex-col gap-2">
              {faq.map(({ q, a }) => (
                <details key={q} className="group rounded-2xl border border-sand-200 bg-surface">
                  <summary className="title-3 flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-6 py-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-sand-100/60 [&::-webkit-details-marker]:hidden">
                    {q}
                    <Plus
                      size={18}
                      weight="bold"
                      className="shrink-0 text-paprika-500 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-45"
                      aria-hidden
                    />
                  </summary>
                  <p className="body-6 px-6 pb-6 text-sand-500">{a}</p>
                </details>
              ))}
            </div>
          </Reveal>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
        </section>

        {/* Risk reversal */}
        <section className="px-6 pb-20 md:pb-24">
          <Reveal className="mx-auto max-w-6xl">
            <h2 className="heading-5 text-center">{t("riskTitle")}</h2>
            <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
              {risks.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-4 rounded-2xl border border-sand-200 bg-surface p-6">
                  <Icon size={24} className="shrink-0 text-mint-600" aria-hidden />
                  <div>
                    <h3 className="title-3">{title}</h3>
                    <p className="body-6 mt-1 text-sand-500">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        {/* Final call to action, same as the hero */}
        <section className="px-6 pb-20 md:pb-24">
          <Reveal className="mx-auto max-w-6xl">
            <div className="flex flex-col items-center gap-6 rounded-3xl bg-[#131209] px-6 py-16 text-center text-white md:py-24">
              <h2 className="heading-4 md:heading-3 max-w-[680px]">{t("finalTitle")}</h2>
              <p className="body-3 max-w-[680px] text-white/70">{t("finalText")}</p>
              <div className="flex flex-col items-center gap-3">
                {cta}
                {!isIn && <p className="caption-4 text-white/60">{t("proof")}</p>}
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <LandingFooter
        locale={locale}
        text={t("footer")}
        privacy={t("privacy")}
        terms={t("terms")}
        languages={<LanguageSwitcher current={locale} />}
      />
    </div>
  );
}

