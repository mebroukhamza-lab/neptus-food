"use client";

import { usePathname } from "next/navigation";
import { routing } from "@/i18n/routing";

const labels: Record<string, string> = { fr: "FR", en: "EN", ar: "ع" };

/** Switches language while staying on the same page. */
export function LanguageSwitcher({ current }: { current: string }) {
  const pathname = usePathname() ?? `/${current}`;
  const rest = pathname.replace(/^\/(fr|en|ar)(?=\/|$)/, "");

  return (
    <nav className="flex gap-1" aria-label="Language">
      {routing.locales.map((l) => (
        <a
          key={l}
          href={`/${l}${rest}`}
          hrefLang={l}
          className={`rounded-lg px-2 py-1 text-sm font-semibold ${
            l === current ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          {labels[l]}
        </a>
      ))}
    </nav>
  );
}
