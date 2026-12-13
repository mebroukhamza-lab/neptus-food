import type { ReactNode } from "react";
import { type Section, sectionIcons, sectionTone } from "./icons";

export function PageHeader({
  section,
  title,
  subtitle,
  action,
}: {
  section: Section;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  const Icon = sectionIcons[section];
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <span className={`icon-chip size-12 ${sectionTone[section]}`}>
          <Icon className="size-6" strokeWidth={2.2} />
        </span>
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink-900 md:text-3xl">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sand-500">{subtitle}</p>}
        </div>
      </div>
      {action}
    </header>
  );
}
