import { Save } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ProductStock } from "@/lib/context";
import { saveRecipe } from "@/lib/actions";
import { RECIPE_LINES, type RecipeWithCost } from "@/lib/recipes";
import { SubmitButton } from "@/components/SubmitButton";
import { productEmoji } from "@/lib/emoji";

/** Create or edit a recipe: name, selling price and up to 10 ingredient rows. */
export async function RecipeForm({
  locale,
  products,
  recipe,
}: {
  locale: string;
  products: ProductStock[];
  recipe?: RecipeWithCost;
}) {
  const t = await getTranslations({ locale, namespace: "recipes" });
  const c = await getTranslations({ locale, namespace: "common" });
  const rows = Array.from({ length: RECIPE_LINES }, (_, i) => recipe?.lines[i]);
  // Show filled rows plus 3 empty ones; the rest stay folded away
  const visible = Math.min(RECIPE_LINES, Math.max(4, (recipe?.lines.length ?? 0) + 1));

  const row = (line: RecipeWithCost["lines"][number] | undefined, i: number) => (
    <li key={i} className="grid grid-cols-[1fr_6.5rem] gap-2">
      <select
        className="input py-2.5"
        name={`product_${i}`}
        defaultValue={line?.product_id ?? ""}
        aria-label={`${t("ingredient")} ${i + 1}`}
      >
        <option value="">—</option>
        {products.map((p) => (
          <option key={p.product_id} value={p.product_id}>
            {productEmoji(p.name)} {p.name} ({c(`units.${p.unit}`)})
          </option>
        ))}
      </select>
      <input
        className="input py-2.5 text-center"
        name={`qty_${i}`}
        inputMode="decimal"
        defaultValue={line ? String(line.qty) : ""}
        placeholder={t("qty")}
        aria-label={`${t("qty")} ${i + 1}`}
        dir="ltr"
      />
    </li>
  );

  return (
    <form action={saveRecipe} className="flex flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      {recipe && <input type="hidden" name="recipe_id" value={recipe.id} />}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <label className="label" htmlFor="name">{t("name")}</label>
          <input className="input" id="name" name="name" required maxLength={80} defaultValue={recipe?.name} placeholder="Café crème" />
        </div>
        <div>
          <label className="label" htmlFor="sell_price">{t("sellPrice")} ({c("currency")})</label>
          <input
            className="input"
            id="sell_price"
            name="sell_price"
            inputMode="decimal"
            defaultValue={recipe ? String(recipe.sell_price) : ""}
            placeholder="15"
            dir="ltr"
          />
        </div>
      </div>

      <div>
        <p className="label">{t("ingredients")}</p>
        <p className="mb-2 text-xs text-sand-500">{t("unitHint")}</p>
        <ul className="flex flex-col gap-2">{rows.slice(0, visible).map((line, i) => row(line, i))}</ul>
        {visible < RECIPE_LINES && (
          // Extra rows fold away; opening them needs no JavaScript
          <details className="group mt-2">
            <summary className="cursor-pointer list-none text-sm font-semibold text-ocean-600 group-open:mb-2 [&::-webkit-details-marker]:hidden">
              + {t("ingredient")}
            </summary>
            <ul className="flex flex-col gap-2">{rows.slice(visible).map((line, i) => row(line, i + visible))}</ul>
          </details>
        )}
      </div>

      <SubmitButton className="btn">
        <Save className="size-5" /> {t("save")}
      </SubmitButton>
    </form>
  );
}
