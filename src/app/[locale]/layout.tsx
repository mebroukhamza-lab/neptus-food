import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { IBM_Plex_Mono, IBM_Plex_Sans_Arabic, Inter, Manrope, Noto_Color_Emoji } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { OfflineSupport } from "@/components/OfflineSupport";
import { cookies } from "next/headers";
import { dirFor, routing } from "@/i18n/routing";
import { isTheme, THEME_COOKIE } from "@/lib/theme";
import "../globals.css";

// Body text: neutral and very readable on small screens
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

// Headings: modern, firm sans-serif
const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-manrope",
  display: "swap",
});

// Quantities, prices and codes: monospace digits that line up like a till display
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-plex-mono",
  display: "swap",
});

// Emoji: Google's Noto design on every device (instead of each system's own),
// loaded in small pieces, only for the emoji a page actually shows
const notoEmoji = Noto_Color_Emoji({
  subsets: ["emoji"],
  weight: "400",
  variable: "--font-noto-emoji",
  display: "swap",
  preload: false,
});

// Arabic: clean, professional companion to Inter
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "common" });
  return {
    title: `${t("appName")} — ${t("tagline")}`,
    description: t("tagline"),
    icons: { icon: "/neptus-logo.webp", apple: "/icons/apple-touch-icon.png" },
    appleWebApp: { capable: true, title: t("appName"), statusBarStyle: "black-translucent" },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0d1d42",
  colorScheme: "light dark",
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "common" });
  // Light / dark choice of this device (cookie). Light unless the user picks dark,
  // or "system" to follow the phone or computer.
  const saved = (await cookies()).get(THEME_COOKIE)?.value;
  const theme = isTheme(saved) ? saved : "light";

  return (
    // suppressHydrationWarning: browser extensions (Grammarly, translators…) add attributes
    // to <html>/<body> before React loads. This only ignores attribute differences on these
    // two tags; real mismatches inside the page are still reported.
    <html
      lang={locale}
      dir={dirFor(locale)}
      data-theme={theme}
      className={`${inter.variable} ${manrope.variable} ${plexArabic.variable} ${plexMono.variable} ${notoEmoji.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen font-sans antialiased" suppressHydrationWarning>
        <OfflineSupport text={t("offline")} />
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
