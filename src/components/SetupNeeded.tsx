import { readFile } from "node:fs/promises";
import path from "node:path";
import { DatabaseZap, ExternalLink } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { CopyButton } from "./CopyButton";

const MIGRATION = "supabase/migrations/0002_team_recipes.sql";

/** True when a Supabase error means a table, column or function from 0002 is missing. */
export function isMissingSchema(error: { code?: string } | null | undefined) {
  // PGRST205 table, PGRST202 function, 42703 column, 42P01 relation
  return !!error && ["PGRST205", "PGRST202", "PGRST204", "42703", "42P01"].includes(error.code ?? "");
}

/** Explains that migration 0002 still has to be run, with the SQL ready to copy. */
export async function SetupNeeded({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "setup" });
  // The SQL file is read from the project folder; if it isn't there (e.g. on a
  // server build), the steps still point to the file in the repository.
  const sql = await readFile(path.join(process.cwd(), MIGRATION), "utf8").catch(() => null);

  return (
    <section className="card mx-auto flex w-full max-w-2xl flex-col gap-5">
      <div className="flex items-center gap-3">
        <span className="icon-chip size-12 bg-saffron-100 text-saffron-600">
          <DatabaseZap className="size-6" strokeWidth={2.2} />
        </span>
        <h1 className="font-display text-2xl font-bold">{t("title")}</h1>
      </div>
      <p className="text-sand-500">{t("help")}</p>
      <ol className="flex flex-col gap-2 ps-5 font-medium [list-style:decimal]">
        <li>{sql ? t("step1") : <code dir="ltr">{MIGRATION}</code>}</li>
        <li>{t("step2")}</li>
        <li>{t("step3")}</li>
        <li>{t("step4")}</li>
      </ol>
      <div className="flex flex-wrap gap-2">
        {sql && <CopyButton text={sql} label={t("copy")} done={t("copied")} />}
        <a className="btn-secondary" href="https://supabase.com/dashboard/projects" target="_blank" rel="noopener noreferrer">
          <ExternalLink className="size-5" /> {t("open")}
        </a>
      </div>
    </section>
  );
}
