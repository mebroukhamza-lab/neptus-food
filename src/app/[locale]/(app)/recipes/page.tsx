import { AlertTriangle, Pencil, Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { FoodAvatar } from "@/components/FoodAvatar";
import { ChefHat } from "lucide-react";
import { EmptyState } from "@/components/MovementList";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { RecipeForm } from "@/components/RecipeForm";
import { getContext, getStock } from "@/lib/context";
import { fmtMoney } from "@/lib/format";
import { getRecipes, marginRate, RecipesError } from "@/lib/recipes";
import { isMissingSchema, SetupNeeded } from "@/components/SetupNeeded";

export default async function RecipesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { locale } = await params;
  const { ok, error } = await searchParams;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "recipes" });
  const c = await getTranslations({ locale, namespace: "common" });

  const [products, recipes] = await Promise.all([
    getStock(ctx),
    getRecipes(ctx).catch((e) => {
      if (e instanceof RecipesError && isMissingSchema(e)) return null;
      throw e;
    }),
  ]);
  if (!recipes) return <SetupNeeded locale={locale} />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader section="recipes" title={t("title")} subtitle={t("help")} />
      <Notice ok={ok} error={error} okText={c("saved")} errorText={c("error")} />

      {products.length === 0 ? (
        <div className="card flex flex-col items-center gap-4 py-12 text-center">
          <ChefHat className="size-8 text-sand-500" strokeWidth={1.8} aria-hidden />
          <p className="font-semibold">{t("noProducts")}</p>
          <a className="btn" href={`/${locale}/products`}>{c("add")}</a>
        </div>
      ) : (
        <details className="group card p-0" open={recipes.length === 0 || undefined}>
          <summary className="flex cursor-pointer list-none items-center gap-3 p-5 font-bold text-ink-900 [&::-webkit-details-marker]:hidden">
            <span className="icon-chip size-10 rounded-xl bg-accent-500 text-white transition group-open:rotate-45">
              <Plus className="size-5" strokeWidth={2.6} />
            </span>
            {t("add")}
          </summary>
          <div className="border-t border-sand-100 p-5">
            <RecipeForm locale={locale} products={products} />
          </div>
        </details>
      )}

      {recipes.length === 0 ? (
        products.length > 0 && (
          <section className="card">
            <EmptyState text={t("empty")} hint={t("emptyHint")} icon={ChefHat} />
          </section>
        )
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {recipes.map((r) => {
            const rate = marginRate(r);
            const low = r.sell_price > 0 && rate < 0.6;
            return (
              <li key={r.id} className="group relative flex flex-col gap-4 rounded-3xl border border-sand-200/70 bg-surface p-5 shadow-soft transition hover:shadow-lift">
                <div className="flex items-start gap-3">
                  <FoodAvatar name={r.name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <a
                      href={`/${locale}/recipes/${r.id}`}
                      className="block truncate font-display text-xl leading-tight font-bold after:absolute after:inset-0 after:rounded-3xl hover:text-accent-600"
                    >
                      {r.name}
                    </a>
                    <p className="mt-1 truncate text-xs text-sand-500">{r.lines.map((l) => l.name).join(" · ")}</p>
                  </div>
                  <Pencil className="size-4 shrink-0 text-sand-500 opacity-60 group-hover:opacity-100" />
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl bg-cream p-2.5">
                    <p className="text-xs font-semibold text-sand-500">{t("cost")}</p>
                    <p className="font-bold" dir="ltr">{fmtMoney(locale, r.cost, c("currency"))}</p>
                  </div>
                  <div className="rounded-2xl bg-cream p-2.5">
                    <p className="text-xs font-semibold text-sand-500">{t("sellPrice")}</p>
                    <p className="font-bold" dir="ltr">{fmtMoney(locale, r.sell_price, c("currency"))}</p>
                  </div>
                  <div className={`rounded-2xl p-2.5 ${low ? "bg-paprika-50" : "bg-mint-50"}`}>
                    <p className="text-xs font-semibold text-sand-500">{t("margin")}</p>
                    <p className={`font-display text-lg font-bold ${low ? "text-paprika-600" : "text-mint-700"}`} dir="ltr">
                      {r.sell_price > 0 ? `${Math.round(rate * 100)}%` : "—"}
                    </p>
                  </div>
                </div>

                {(low || r.missingPrice) && (
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-saffron-600">
                    <AlertTriangle className="size-4" /> {r.missingPrice ? t("missingPrice") : t("lowMargin")}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
