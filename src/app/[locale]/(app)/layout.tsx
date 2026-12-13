import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { logout } from "@/lib/actions";
import { getContext } from "@/lib/context";

const NAV = [
  { href: "dashboard", key: "dashboard", icon: "📊" },
  { href: "stock-in", key: "stockIn", icon: "📦" },
  { href: "waste", key: "waste", icon: "🗑️" },
  { href: "count", key: "count", icon: "📋" },
  { href: "order", key: "order", icon: "💬" },
  { href: "products", key: "products", icon: "🥛" },
  { href: "suppliers", key: "suppliers", icon: "🚚" },
] as const;

export default async function AppLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "nav" });
  const c = await getTranslations({ locale, namespace: "common" });

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="text-lg font-bold leading-tight text-brand-900">{c("appName")}</p>
            <p className="truncate text-xs text-slate-500">{ctx.businessName}</p>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher current={locale} />
            <form action={logout}>
              <input type="hidden" name="locale" value={locale} />
              <button type="submit" className="rounded-lg px-2 py-1 text-sm text-slate-600 hover:bg-slate-100">
                {c("logout")}
              </button>
            </form>
          </div>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-3 pb-2">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={`/${locale}/${n.href}`}
              className="shrink-0 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-brand-50"
            >
              <span aria-hidden>{n.icon}</span> {t(n.key)}
            </a>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl p-4">{children}</main>
    </div>
  );
}
