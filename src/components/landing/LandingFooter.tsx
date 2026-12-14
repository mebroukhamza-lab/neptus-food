import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";

/** Footer shared by the landing page, the legal pages and the 404. */
export function LandingFooter({
  locale,
  text,
  privacy,
  terms,
  languages,
}: {
  locale: string;
  text: string;
  privacy: string;
  terms: string;
  languages?: ReactNode;
}) {
  return (
    <footer className="border-t border-sand-200 px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
        <a href={`/${locale}`} aria-label="Neptus Food" className="rounded-lg">
          <Logo size={28} />
        </a>
        <nav aria-label={`${privacy}, ${terms}`} className="flex flex-wrap items-center justify-center gap-4">
          <a href={`/${locale}/privacy`} className="caption-1 rounded text-ink-800 underline-offset-4 hover:underline">
            {privacy}
          </a>
          <a href={`/${locale}/terms`} className="caption-1 rounded text-ink-800 underline-offset-4 hover:underline">
            {terms}
          </a>
          {languages}
        </nav>
        <p className="caption-4 text-center text-sand-500">
          {text} · <span dir="ltr">© 2026 Neptus</span>
        </p>
      </div>
    </footer>
  );
}
