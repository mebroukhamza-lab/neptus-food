"use client";

import { type ReactNode, useEffect, useState } from "react";
import { Logo } from "@/components/Logo";

type Link = { href: string; label: string };

/**
 * Floating navigation for the landing page: a compact translucent bar
 * that marks the section in view, and a full height menu on phones.
 */
export function LandingNav({
  home,
  links,
  action,
  languages,
  menuLabel,
  closeLabel,
}: {
  home: string;
  links: Link[];
  action: Link;
  languages: ReactNode;
  menuLabel: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);

  // Mark the section currently in view
  useEffect(() => {
    const sections = links
      .map((l) => document.querySelector<HTMLElement>(l.href))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(`#${e.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [links]);

  // Lock the page behind the open menu, close it with Escape
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
        <nav
          aria-label="Neptus Food"
          className="pointer-events-auto flex items-center gap-4 rounded-2xl border border-sand-200 bg-white/75 py-2 ps-3 pe-2 backdrop-blur-xl"
        >
          <a href={home} aria-label="Neptus Food" className="rounded-lg">
            <Logo size={32} />
          </a>
          <ul className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={current === l.href ? "true" : undefined}
                  className="title-4 rounded-lg px-3 py-2 text-ink-800 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-sand-100 aria-[current]:bg-sand-100 aria-[current]:text-ink-900"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <span className="hidden md:block">{languages}</span>
          <a href={action.href} className="lp-btn-ghost button-sm hidden md:inline-flex">
            {action.label}
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="lp-menu"
            aria-label={open ? closeLabel : menuLabel}
            className="lp-btn-ghost relative size-10 md:hidden"
          >
            {/* two lines that turn into a cross */}
            <span
              className={`absolute h-0.5 w-5 rounded bg-ink-900 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                open ? "rotate-45" : "-translate-y-1"
              }`}
            />
            <span
              className={`absolute h-0.5 w-5 rounded bg-ink-900 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                open ? "-rotate-45" : "translate-y-1"
              }`}
            />
          </button>
        </nav>
      </div>

      {/* Phone menu: full height panel */}
      <div
        id="lp-menu"
        data-open={open || undefined}
        aria-hidden={!open}
        inert={!open}
        className={`fixed inset-0 z-40 bg-cream/95 px-6 pt-24 pb-10 backdrop-blur-2xl transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <ul className="flex flex-col gap-2">
          {[...links, action].map((l, i) => (
            <li
              key={l.href}
              className="lp-menu-link"
              style={{ transitionDelay: open ? `${Math.min(i * 60, 400)}ms` : "0ms" }}
            >
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className="heading-5 block rounded-xl px-3 py-3 text-ink-900 hover:bg-sand-100"
              >
                {l.label}
              </a>
            </li>
          ))}
          <li
            className="lp-menu-link mt-6 px-3"
            style={{ transitionDelay: open ? `${Math.min((links.length + 1) * 60, 400)}ms` : "0ms" }}
          >
            {languages}
          </li>
        </ul>
      </div>
    </>
  );
}
