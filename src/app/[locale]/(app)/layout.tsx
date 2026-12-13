import { LogOut, Store } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { FoodPattern } from "@/components/FoodPattern";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Logo";
import { type NavItem, NavLinks } from "@/components/NavLinks";
import { logout } from "@/lib/actions";
import { getContext } from "@/lib/context";
import { isAccent } from "@/lib/theme";
import { SubmitButton } from "@/components/SubmitButton";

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
  const s = await getTranslations({ locale, namespace: "settings" });

  const daily: NavItem[] = [
    { section: "dashboard", label: t("dashboard") },
    { section: "stock-in", label: t("stockIn") },
    { section: "waste", label: t("waste") },
    { section: "count", label: t("count") },
    { section: "order", label: t("order") },
  ];
  const setup: NavItem[] = [
    { section: "products", label: t("products") },
    { section: "suppliers", label: t("suppliers") },
    { section: "recipes", label: t("recipes") },
    { section: "report", label: t("report") },
    { section: "settings", label: t("settings") },
  ];

  const logoutButton = (light: boolean) => (
    <form action={logout}>
      <input type="hidden" name="locale" value={locale} />
      <SubmitButton
        title={c("logout")}
        className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
          light ? "text-white/60 hover:bg-white/8 hover:text-white" : "text-sand-500 hover:bg-sand-100 hover:text-ink-800"
        }`}
      >
        <LogOut className="size-4 rtl:-scale-x-100" />
        <span className="sr-only">{c("logout")}</span>
      </SubmitButton>
    </form>
  );

  return (
    // data-accent: the business's chosen action color for everything inside the app
    <div className="min-h-screen lg:flex" data-accent={isAccent(ctx.accent) ? ctx.accent : "paprika"}>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden print:!hidden h-screen w-72 shrink-0 overflow-hidden bg-navy lg:block">
        <FoodPattern className="text-white/[0.045]" rows={9} cols={3} />
        <div className="pointer-events-none absolute -bottom-24 -start-24 size-72 rounded-full bg-accent-500/20 blur-3xl" />
        <div className="relative flex h-full flex-col p-5">
        <div className="px-2 pt-1 pb-5">
          <Logo tone="light" size={44} />
        </div>

        <div className="mb-5 flex items-center gap-3 rounded-2xl bg-white/6 p-3 ring-1 ring-white/10">
          {ctx.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- logo from Supabase Storage
            <img src={ctx.logoUrl} alt="" className="size-11 shrink-0 rounded-2xl bg-white object-contain p-1" />
          ) : (
            <span className="icon-chip size-10 overflow-hidden bg-accent-500 text-white">
              <Store className="size-5" />
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-bold text-white">{ctx.businessName}</p>
            <p className="truncate text-xs text-white/50">
              {ctx.role === "owner" ? s("owner") : s("manager")}
            </p>
          </div>
        </div>

        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 [scrollbar-width:thin]">
          <nav className="flex flex-col gap-1">
            <NavLinks locale={locale} items={daily} variant="sidebar" />
          </nav>
          <div className="my-3 h-px bg-white/10" />
          <nav className="flex flex-col gap-1">
            <NavLinks locale={locale} items={setup} variant="sidebar" />
          </nav>
        </div>

        <div className="flex items-center justify-between gap-2 pt-4">
          <LanguageSwitcher current={locale} tone="light" />
          {logoutButton(true)}
        </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-20 print:hidden border-b border-sand-200/70 bg-cream/90 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
            <div className="flex min-w-0 items-center gap-2.5">
              {ctx.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- logo from Supabase Storage
                <img src={ctx.logoUrl} alt="" className="size-10 shrink-0 rounded-xl bg-white object-contain p-0.5 ring-1 ring-sand-200" />
              )}
              <div className="flex min-w-0 flex-col">
                <Logo size={32} />
                <span className="mt-1 truncate text-xs font-medium text-sand-500">{ctx.businessName}</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <LanguageSwitcher current={locale} />
              {logoutButton(false)}
            </div>
          </div>
          <nav className="flex gap-1.5 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
            <NavLinks locale={locale} items={setup} variant="chip" />
          </nav>
        </header>

        <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 md:px-8 lg:pt-10 lg:pb-12">{children}</main>

        {/* Mobile bottom tabs */}
        <nav className="fixed inset-x-0 bottom-0 z-20 print:hidden border-t border-sand-200/70 bg-surface/95 px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgb(13_29_66/0.15)] backdrop-blur lg:hidden">
          <div className="flex">
            <NavLinks
              locale={locale}
              items={daily.map((d) => (d.section === "dashboard" ? { ...d, label: t("home") } : d))}
              variant="bottom"
            />
          </div>
        </nav>
      </div>
    </div>
  );
}
