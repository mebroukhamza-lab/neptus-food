"use client";

import { RotateCw, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

/** Shown inside the app frame when a page fails, instead of a blank error screen. */
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("common");
  useEffect(() => console.error(error), [error]);

  return (
    <div className="card mx-auto flex max-w-md flex-col items-center gap-3 py-12 text-center">
      <TriangleAlert className="size-9 text-saffron-600" strokeWidth={1.8} aria-hidden />
      <h1 className="font-display text-2xl font-bold">{t("pageError")}</h1>
      <p className="text-sand-500">{t("pageErrorHelp")}</p>
      <button type="button" className="btn mt-2" onClick={reset}>
        <RotateCw className="size-5" /> {t("retry")}
      </button>
      {error.digest && <p className="text-xs text-sand-400" dir="ltr">#{error.digest}</p>}
    </div>
  );
}
