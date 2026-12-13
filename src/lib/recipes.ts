import type { getContext } from "./context";

/** A database error while loading recipes, keeping Supabase's error code. */
export class RecipesError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Ingredient rows shown in the recipe form. */
export const RECIPE_LINES = 10;

export type RecipeWithCost = {
  id: string;
  name: string;
  sell_price: number;
  cost: number;
  missingPrice: boolean;
  lines: { product_id: string; name: string; unit: string; qty: number; unit_cost: number }[];
};

/** Recipes with their ingredient cost, from current purchase prices. */
export async function getRecipes(ctx: Awaited<ReturnType<typeof getContext>>, id?: string): Promise<RecipeWithCost[]> {
  let query = ctx.supabase
    .from("recipes")
    .select("id, name, sell_price, recipe_lines(product_id, qty, products(name, unit, unit_cost))")
    .eq("business_id", ctx.businessId)
    .order("name");
  if (id) query = query.eq("id", id);
  const { data, error } = await query;
  // Supabase errors are plain objects: wrap them so the message shows up in logs
  if (error) throw new RecipesError(error.code, `recipes: ${error.code} ${error.message}`);

  return (data ?? []).map((r) => {
    const lines = ((r.recipe_lines ?? []) as unknown as {
      product_id: string;
      qty: number;
      products: { name: string; unit: string; unit_cost: number } | null;
    }[]).map((l) => ({
      product_id: l.product_id,
      name: l.products?.name ?? "",
      unit: l.products?.unit ?? "piece",
      qty: Number(l.qty),
      unit_cost: Number(l.products?.unit_cost ?? 0),
    }));
    return {
      id: r.id as string,
      name: r.name as string,
      sell_price: Number(r.sell_price),
      cost: lines.reduce((s, l) => s + l.qty * l.unit_cost, 0),
      missingPrice: lines.some((l) => l.unit_cost <= 0),
      lines,
    };
  });
}

/** Margin as a share of the selling price (0.7 = 70%). */
export function marginRate(r: { sell_price: number; cost: number }) {
  return r.sell_price > 0 ? (r.sell_price - r.cost) / r.sell_price : 0;
}
