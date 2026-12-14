import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { getLocale, getTranslations } from "next-intl/server";
import { SimplePage } from "@/components/landing/SimplePage";

export default async function NotFound() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "landing" });
  return (
    <SimplePage locale={locale}>
      <p className="heading-1 text-sand-200" dir="ltr" aria-hidden>
        404
      </p>
      <h1 className="heading-4 md:heading-3 mt-6 max-w-[680px]">{t("notFoundTitle")}</h1>
      <p className="body-3 mt-4 max-w-[680px] text-sand-500">{t("notFoundText")}</p>
      <a href={`/${locale}`} className="lp-btn button-md mt-8">
        <ArrowLeft size={18} weight="bold" className="rtl:-scale-x-100" aria-hidden /> {t("backHome")}
      </a>
    </SimplePage>
  );
}