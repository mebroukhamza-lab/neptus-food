import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

/**
 * Everything a signed-in page or action needs: the Supabase client, the user,
 * and their business. Sends the visitor to login or onboarding when needed.
 */
export async function getContext(locale: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/login`);

  const { data: membership } = await supabase
    .from("business_members")
    .select("business_id, role, businesses(name, currency)")
    .eq("user_id", user.id)
    .order("created_at")
    .limit(1)
    .maybeSingle();

  if (!membership) redirect(`/${locale}/onboarding`);

  const business = membership.businesses as unknown as { name: string; currency: string } | null;

  return {
    supabase,
    user,
    businessId: membership.business_id as string,
    role: membership.role as "owner" | "manager",
    businessName: business?.name ?? "",
    currency: business?.currency ?? "MAD",
  };
}

export type ProductStock = {
  product_id: string;
  name: string;
  unit: string;
  min_level: number;
  unit_cost: number;
  supplier_id: string | null;
  stock: number;
};

/** Active products with their current stock, sorted by name. */
export async function getStock(ctx: Awaited<ReturnType<typeof getContext>>): Promise<ProductStock[]> {
  const { data, error } = await ctx.supabase
    .from("product_stock")
    .select("product_id, name, unit, min_level, unit_cost, supplier_id, stock")
    .eq("business_id", ctx.businessId)
    .eq("archived", false)
    .order("name");
  if (error) throw error;
  return (data ?? []).map((r) => ({
    ...r,
    min_level: Number(r.min_level),
    unit_cost: Number(r.unit_cost),
    stock: Number(r.stock),
  })) as ProductStock[];
}

export function isLow(p: ProductStock) {
  return p.min_level > 0 && p.stock <= p.min_level;
}
