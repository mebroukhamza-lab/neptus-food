"use server";

import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";
import { getContext, getStock } from "./context";
import { cleanPhone, parseNum } from "./format";
import { type StarterPack, starterPacks } from "./starter";
import { createClient } from "./supabase/server";

const UNITS = ["kg", "g", "l", "ml", "piece", "pack"] as const;
const WASTE_REASONS = ["expired", "spoiled", "broken", "staff", "other"] as const;

function localeOf(form: FormData): string {
  const l = String(form.get("locale") ?? "");
  return (routing.locales as readonly string[]).includes(l) ? l : routing.defaultLocale;
}

function text(form: FormData, key: string): string {
  return String(form.get(key) ?? "").trim();
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function login(form: FormData) {
  const locale = localeOf(form);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: text(form, "email"),
    password: String(form.get("password") ?? ""),
  });
  if (error) redirect(`/${locale}/login?error=invalid`);
  redirect(`/${locale}/dashboard`);
}

export async function signup(form: FormData) {
  const locale = localeOf(form);
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: text(form, "email"),
    password: String(form.get("password") ?? ""),
  });
  if (error) redirect(`/${locale}/login?mode=signup&error=signup`);
  // Email confirmation on: no session yet. Off: signed in right away.
  if (!data.session) redirect(`/${locale}/login?info=check-email`);
  redirect(`/${locale}/onboarding`);
}

export async function logout(form: FormData) {
  const locale = localeOf(form);
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`/${locale}/login`);
}

// ---------------------------------------------------------------------------
// Onboarding
// ---------------------------------------------------------------------------

export async function createBusiness(form: FormData) {
  const locale = localeOf(form);
  const name = text(form, "name");
  if (!name) redirect(`/${locale}/onboarding?error=1`);

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_business", { business_name: name });
  if (error) redirect(`/${locale}/onboarding?error=1`);
  redirect(`/${locale}/products`);
}

// ---------------------------------------------------------------------------
// Products & suppliers
// ---------------------------------------------------------------------------

export async function addProduct(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const unit = text(form, "unit");
  const supplierId = text(form, "supplier_id");

  const { error } = await ctx.supabase.from("products").insert({
    business_id: ctx.businessId,
    name: text(form, "name"),
    unit: (UNITS as readonly string[]).includes(unit) ? unit : "piece",
    min_level: Math.max(0, parseNum(form.get("min_level")) ?? 0),
    unit_cost: Math.max(0, parseNum(form.get("unit_cost")) ?? 0),
    supplier_id: supplierId || null,
  });
  redirect(`/${locale}/products?${error ? "error=1" : "ok=1"}`);
}

export async function archiveProduct(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  await ctx.supabase
    .from("products")
    .update({ archived: true })
    .eq("id", text(form, "product_id"))
    .eq("business_id", ctx.businessId);
  redirect(`/${locale}/products`);
}

export async function addStarterProducts(form: FormData) {
  const locale = localeOf(form) as "fr" | "en" | "ar";
  const ctx = await getContext(locale);
  const pack: StarterPack = text(form, "pack") === "restaurant" ? "restaurant" : "cafe";
  const existing = new Set((await getStock(ctx)).map((p) => p.name.toLowerCase()));

  const rows = starterPacks[pack]
    .filter((p) => !existing.has(p[locale].toLowerCase()))
    .map((p) => ({ business_id: ctx.businessId, name: p[locale], unit: p.unit, min_level: p.min }));

  const { error } = rows.length ? await ctx.supabase.from("products").insert(rows) : { error: null };
  redirect(`/${locale}/products?${error ? "error=1" : "ok=1"}`);
}

export async function addSupplier(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const { error } = await ctx.supabase.from("suppliers").insert({
    business_id: ctx.businessId,
    name: text(form, "name"),
    whatsapp: cleanPhone(form.get("whatsapp")),
  });
  redirect(`/${locale}/suppliers?${error ? "error=1" : "ok=1"}`);
}

// ---------------------------------------------------------------------------
// Stock movements
// ---------------------------------------------------------------------------

export async function recordDelivery(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const productId = text(form, "product_id");
  const qty = parseNum(form.get("qty"));
  const unitCost = parseNum(form.get("unit_cost"));

  if (!productId || qty === null || qty <= 0) redirect(`/${locale}/stock-in?error=1`);

  const { error } = await ctx.supabase.from("stock_movements").insert({
    business_id: ctx.businessId,
    product_id: productId,
    type: "in",
    qty,
    unit_cost: unitCost !== null && unitCost >= 0 ? unitCost : null,
    note: text(form, "note") || null,
  });

  // Keep the product's purchase price up to date with the latest delivery
  if (!error && unitCost !== null && unitCost >= 0) {
    await ctx.supabase
      .from("products")
      .update({ unit_cost: unitCost })
      .eq("id", productId)
      .eq("business_id", ctx.businessId);
  }

  redirect(`/${locale}/stock-in?${error ? "error=1" : "ok=1"}`);
}

export async function recordWaste(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const productId = text(form, "product_id");
  const qty = parseNum(form.get("qty"));
  const reason = text(form, "reason");

  if (!productId || qty === null || qty <= 0) redirect(`/${locale}/waste?error=1`);

  const { error } = await ctx.supabase.from("stock_movements").insert({
    business_id: ctx.businessId,
    product_id: productId,
    type: "waste",
    qty: -qty,
    reason: (WASTE_REASONS as readonly string[]).includes(reason) ? reason : "other",
  });
  redirect(`/${locale}/waste?${error ? "error=1" : "ok=1"}`);
}

export async function saveCount(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const stock = await getStock(ctx);
  const batch = `count:${new Date().toISOString()}`;

  const rows = stock.flatMap((p) => {
    const counted = parseNum(form.get(`counted_${p.product_id}`));
    if (counted === null || counted < 0) return [];
    const diff = Math.round((counted - p.stock) * 1000) / 1000;
    if (diff === 0) return [];
    return [{ business_id: ctx.businessId, product_id: p.product_id, type: "adjust", qty: diff, note: batch }];
  });

  const { error } = rows.length ? await ctx.supabase.from("stock_movements").insert(rows) : { error: null };
  if (error) redirect(`/${locale}/count?error=1`);
  redirect(`/${locale}/count?batch=${encodeURIComponent(batch)}`);
}
