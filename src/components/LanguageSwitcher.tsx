"use client";

import { usePathname } from "next/navigation";
import { routing } from "@/i18n/routing";

const labels: Record<string, string> = { fr: "FR", en: "EN", ar: "ع" };

/** Switches language while staying on the same page. `tone="light"` for dark backgrounds. */
export function LanguageSwitcher({ current, tone = "dark" }: { current: string; tone?: "dark" | "light" }) {
  const pathname = usePathname() ?? `/${current}`;
  const rest = pathname.replace(/^\/(fr|en|ar)(?=\/|$)/, "");

  const track = tone === "light" ? "bg-white/10" : "bg-sand-100";
  const idle = tone === "light" ? "text-white/70 hover:text-white" : "text-sand-500 hover:text-ink-800";
  // On the navy panels the active language stays a white pill in both themes
  const active = tone === "light" ? "bg-white text-navy shadow" : "bg-surface text-ink-900 shadow-soft";

  return (
    <nav className={`inline-flex gap-0.5 rounded-xl p-1 ${track}`} aria-label="Language" dir="ltr">
      {routing.locales.map((l) => (
        <a
          key={l}
          href={`/${l}${rest}`}
          hrefLang={l}
          aria-current={l === current ? "true" : undefined}
          className={`min-w-8 rounded-lg px-2 py-1 text-center text-sm font-bold transition ${
            l === current ? active : idle
          }`}
        >
          {labels[l]}
        </a>
      ))}
    </nav>
  );
}
