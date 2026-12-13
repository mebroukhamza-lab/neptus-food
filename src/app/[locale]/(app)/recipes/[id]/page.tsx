import { ArrowLeft, Trash2 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { FoodAvatar } from "@/components/FoodAvatar";
import { Notice } from "@/components/Notice";
import { RecipeForm } from "@/components/RecipeForm";
import { deleteRecipe } from "@/lib/actions";
import { getContext, getStock } from "@/lib/context";
import { fmtMoney } from "@/lib/format";
import { getRecipes, marginRate, RecipesError } from "@/lib/recipes";
import { isMissingSchema, SetupNeeded } from "@/components/SetupNeeded";
import { SubmitButton } from "@/components/SubmitButton";

export default async function EditRecipePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale, id } = await params;
  const { error } = await searchParams;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "recipes" });
  const c = await getTranslations({ locale, namespace: "common" });

  const [products, recipes] = await Promise.all([
    getStock(ctx),
    getRecipes(ctx, id).catch((e) => {
      if (e instanceof RecipesError && isMissingSchema(e)) return null;
      throw e;
    }),
  ]);
  if (!recipes) return <SetupNeeded locale={locale} />;
  const [recipe] = recipes;
  if (!recipe) notFound();
  const rate = marginRate(recipe);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <a href={`/${locale}/recipes`} className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-sand-500 hover:text-ink-800">
        <ArrowLeft className="size-4 rtl:-scale-x-100" /> {c("back")}
      </a>

      <header className="flex items-center gap-4">
        <FoodAvatar name={recipe.name} size="lg" />
        <div>
          <h1 className="font-display text-3xl font-bold text-ink-900">{recipe.name}</h1>
          <p className="text-sm text-sand-500">
            {t("cost")}: <strong dir="ltr">{fmtMoney(locale, recipe.cost, c("currency"))}</strong>
            {recipe.sell_price > 0 && (
              <>
                {" · "}
                {t("margin")}: <strong dir="ltr">{Math.round(rate * 100)}%</strong>
              </>
            )}
          </p>
        </div>
      </header>

      <Notice error={error} okText="" errorText={c("error")} />

      <section className="card">
        <RecipeForm locale={locale} products={products} recipe={recipe} />
      </section>

      <form action={deleteRecipe} className="flex justify-end">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="recipe_id" value={recipe.id} />
        <SubmitButton className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-paprika-600 hover:bg-paprika-50">
          <Trash2 className="size-4" /> {c("delete")}
        </SubmitButton>
      </form>
    </div>
  );
}
