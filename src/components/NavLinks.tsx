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
          className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[13px] font-semibold whitespace-nowrap transition ${
            active ? "bg-accent-500 text-white" : "bg-surface text-ink-800 ring-1 ring-sand-200 hover:bg-sand-100"
          }`}
        >
          <Icon className="size-4" strokeWidth={2.2} />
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
          className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-0.5 py-2 text-[10.5px] font-semibold tracking-tight transition ${
            active ? "text-accent-600" : "text-sand-500 hover:text-ink-800"
          }`}
        >
          <span className={`rounded-xl px-3 py-1 transition ${active ? "bg-accent-100" : ""}`}>
            <Icon className="size-5" strokeWidth={2.2} />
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
        className={`group flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[15px] font-semibold transition ${
          active
            ? "bg-accent-500 text-white shadow-[0_3px_0_0_color-mix(in_srgb,var(--color-accent-500)_68%,black),inset_0_1px_0_0_rgb(255_255_255/0.22)]"
            : "text-white/70 hover:bg-white/8 hover:text-white"
        }`}
      >
        <Icon className="size-5 shrink-0" strokeWidth={2.2} />
        <span className="truncate">{label}</span>
      </a>
    );
  });
}
