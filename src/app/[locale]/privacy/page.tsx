import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SimplePage } from "@/components/landing/SimplePage";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "landing" });
  return { title: `${t("privacyTitle")} · Neptus Food`, robots: { index: false } };
}

// {{legal text}}: the privacyTitle text goes here once it is written.
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "landing" });
  return (
    <SimplePage locale={locale}>
      <h1 className="heading-4 md:heading-3 max-w-[680px]">{t("privacyTitle")}</h1>
      <p className="body-3 mt-4 max-w-[680px] text-sand-500">{t("legalPending")}</p>
    </SimplePage>
  );
}