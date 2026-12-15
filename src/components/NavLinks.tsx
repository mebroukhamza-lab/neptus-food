"use client";

import { usePathname } from "next/navigation";
import { type Section, sectionIcons } from "./icons";

export type NavItem = { section: Section; label: string };

/** Sidebar (desktop) or bottom tab bar (mobile), with the current page highlighted. */
export function NavLinks({
  locale,
  items,
  variant,
}: {
  locale: string;
  items: NavItem[];
  variant: "sidebar" | "bottom" | "chip";
}) {
  const pathname = usePathname() ?? "";

  return items.map(({ section, label }) => {
    const href = `/${locale}/${section}`;
    const active = pathname === href || pathname.startsWith(`${href}/`);
    const Icon = sectionIcons[section];

    if (variant === "chip") {
      return (
        <a
          key={section}
          href={href}
          aria-current={active ? "page" : undefined}
          className={`inline-flex h-8 items-center gap-2 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors duration-150 ${
            active ? "bg-ink-900 text-cream" : "bg-surface text-ink-800 ring-1 ring-sand-200 hover:bg-sand-100"
          }`}
        >
          <Icon className="size-4" strokeWidth={1.5} />
          {label}
        </a>
      );
    }

    if (variant === "bottom") {
      return (
        <a
          key={section}
          href={href}
          aria-current={active ? "page" : undefined}
          className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-2 text-xs font-medium transition-colors duration-150 ${
            active ? "text-ink-900" : "text-sand-500 hover:text-ink-800"
          }`}
        >
          <span className={`rounded-lg px-3 py-1 transition-colors duration-150 ${active ? "bg-sand-200" : ""}`}>
            <Icon className="size-5" strokeWidth={1.5} />
          </span>
          <span className="w-full truncate text-center">{label}</span>
        </a>
      );
    }

    return (
      <a
        key={section}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`group relative flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150 ${
          active
            ? "bg-white/10 text-white shadow-[inset_0_1px_0_0_rgb(255_255_255/0.08)]"
            : "text-white/65 hover:bg-white/6 hover:text-white"
        }`}
      >
        <Icon className={`size-[18px] shrink-0 ${active ? "text-accent-500" : ""}`} strokeWidth={1.5} />
        <span className="truncate">{label}</span>
      </a>
    );
  });
}
