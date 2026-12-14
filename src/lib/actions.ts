"use server";

import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";
import { getContext, getStock } from "./context";
import { RECIPE_LINES } from "./recipes";
import { isAccent, isTheme, THEME_COOKIE } from "./theme";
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

/** Turns a Supabase sign-up error into one of the messages the login page knows. */
function signupErrorKind(code: string | undefined, message: string) {
  const m = message.toLowerCase();
  if (code === "user_already_exists" || code === "email_exists" || m.includes("already registered")) return "exists";
  if (code === "weak_password" || m.includes("password")) return "weak";
  if (code?.startsWith("over_") || m.includes("rate limit")) return "rate";
  if (code === "email_address_invalid" || code === "email_address_not_authorized" || m.includes("invalid")) return "email";
  return "signup";
}

export async function signup(form: FormData) {
  const locale = localeOf(form);
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: text(form, "email"),
    password: String(form.get("password") ?? ""),
  });
  if (error) {
    // Log the real reason on the server (Vercel → Logs), show a clear one to the user
    console.error("signup failed:", error.code, error.message);
    redirect(`/${locale}/login?mode=signup&error=${signupErrorKind(error.code, error.message)}`);
  }
  // With email confirmation on, an existing email "succeeds" with no identities
  if (data.user && data.user.identities?.length === 0) redirect(`/${locale}/login?mode=signup&error=exists`);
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

  redirect(`/${locale}/stock-in?${error ? "error=1" : `ok=1&p=${productId}&q=${qty}`}`);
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
  redirect(`/${locale}/waste?${error ? "error=1" : `ok=1&p=${productId}&q=${qty}`}`);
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

// ---------------------------------------------------------------------------
// Edit products & suppliers
// ---------------------------------------------------------------------------

export async function updateProduct(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const id = text(form, "product_id");
  const unit = text(form, "unit");
  const supplierId = text(form, "supplier_id");

  const { error } = await ctx.supabase
    .from("products")
    .update({
      name: text(form, "name"),
      unit: (UNITS as readonly string[]).includes(unit) ? unit : "piece",
      min_level: Math.max(0, parseNum(form.get("min_level")) ?? 0),
      unit_cost: Math.max(0, parseNum(form.get("unit_cost")) ?? 0),
      supplier_id: supplierId || null,
    })
    .eq("id", id)
    .eq("business_id", ctx.businessId);
  if (error) redirect(`/${locale}/products/${id}?error=1`);
  redirect(`/${locale}/products?ok=1`);
}

export async function updateSupplier(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const id = text(form, "supplier_id");
  const { error } = await ctx.supabase
    .from("suppliers")
    .update({ name: text(form, "name"), whatsapp: cleanPhone(form.get("whatsapp")) })
    .eq("id", id)
    .eq("business_id", ctx.businessId);
  if (error) redirect(`/${locale}/suppliers/${id}?error=1`);
  redirect(`/${locale}/suppliers?ok=1`);
}

export async function deleteSupplier(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const { error } = await ctx.supabase
    .from("suppliers")
    .delete()
    .eq("id", text(form, "supplier_id"))
    .eq("business_id", ctx.businessId);
  redirect(`/${locale}/suppliers?${error ? "error=1" : "ok=1"}`);
}

// ---------------------------------------------------------------------------
// Password reset
// ---------------------------------------------------------------------------

async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function requestPasswordReset(form: FormData) {
  const locale = localeOf(form);
  const supabase = await createClient();
  const origin = await siteOrigin();
  // The email link comes back through /auth/callback, which signs the user in
  // and sends them to the "new password" page.
  await supabase.auth.resetPasswordForEmail(text(form, "email"), {
    redirectTo: `${origin}/${locale}/auth/callback?next=${encodeURIComponent(`/${locale}/reset-password`)}`,
  });
  // Same answer whether or not the account exists, so emails can't be probed
  redirect(`/${locale}/forgot?sent=1`);
}

export async function updatePassword(form: FormData) {
  const locale = localeOf(form);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/forgot?error=invalid`);
  const { error } = await supabase.auth.updateUser({ password: String(form.get("password") ?? "") });
  if (error) redirect(`/${locale}/reset-password?error=1`);
  redirect(`/${locale}/dashboard?pw=1`);
}

// ---------------------------------------------------------------------------
// Team
// ---------------------------------------------------------------------------

export async function joinBusiness(form: FormData) {
  const locale = localeOf(form);
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("join_business", { code: text(form, "code") });
  if (error || !data) redirect(`/${locale}/onboarding?error=code`);
  redirect(`/${locale}/dashboard`);
}

export async function updateBusiness(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  if (ctx.role !== "owner") redirect(`/${locale}/settings?error=1`);
  const name = text(form, "name");
  const { error } = name
    ? await ctx.supabase.from("businesses").update({ name }).eq("id", ctx.businessId)
    : { error: true };
  redirect(`/${locale}/settings?${error ? "error=1" : "ok=1"}`);
}

export async function regenerateCode(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const { error } = await ctx.supabase.rpc("regenerate_join_code", { b: ctx.businessId });
  redirect(`/${locale}/settings?${error ? "error=1" : "ok=1"}`);
}

export async function removeMember(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const { error } = await ctx.supabase.rpc("remove_member", { b: ctx.businessId, member_id: text(form, "user_id") });
  redirect(`/${locale}/settings?${error ? "error=1" : "ok=1"}`);
}

// ---------------------------------------------------------------------------
// Recipes
// ---------------------------------------------------------------------------

export async function saveRecipe(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const existingId = text(form, "recipe_id");
  const name = text(form, "name");
  const sellPrice = Math.max(0, parseNum(form.get("sell_price")) ?? 0);

  const lines: { product_id: string; qty: number }[] = [];
  for (let i = 0; i < RECIPE_LINES; i++) {
    const productId = text(form, `product_${i}`);
    const qty = parseNum(form.get(`qty_${i}`));
    if (productId && qty !== null && qty > 0) lines.push({ product_id: productId, qty });
  }
  const back = `/${locale}/recipes${existingId ? `/${existingId}` : ""}`;
  if (!name || lines.length === 0) redirect(`${back}?error=1`);

  let recipeId = existingId;
  if (existingId) {
    const { error } = await ctx.supabase
      .from("recipes")
      .update({ name, sell_price: sellPrice })
      .eq("id", existingId)
      .eq("business_id", ctx.businessId);
    if (error) redirect(`${back}?error=1`);
    await ctx.supabase.from("recipe_lines").delete().eq("recipe_id", existingId);
  } else {
    const { data, error } = await ctx.supabase
      .from("recipes")
      .insert({ business_id: ctx.businessId, name, sell_price: sellPrice })
      .select("id")
      .single();
    if (error || !data) redirect(`${back}?error=1`);
    recipeId = data.id as string;
  }

  const { error } = await ctx.supabase
    .from("recipe_lines")
    .insert(lines.map((l) => ({ ...l, recipe_id: recipeId })));
  redirect(`/${locale}/recipes?${error ? "error=1" : "ok=1"}`);
}

export async function deleteRecipe(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const { error } = await ctx.supabase
    .from("recipes")
    .delete()
    .eq("id", text(form, "recipe_id"))
    .eq("business_id", ctx.businessId);
  redirect(`/${locale}/recipes?${error ? "error=1" : "ok=1"}`);
}

// ---------------------------------------------------------------------------
// Appearance: light / dark (per device), accent color and logo (per business)
// ---------------------------------------------------------------------------

export async function setTheme(form: FormData) {
  const locale = localeOf(form);
  const theme = text(form, "theme");
  if (isTheme(theme)) {
    (await cookies()).set(THEME_COOKIE, theme, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
  revalidatePath("/", "layout");
  redirect(`/${locale}/settings?ok=1#appearance`);
}

export async function setAccent(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const accent = text(form, "accent");
  if (ctx.role !== "owner" || !isAccent(accent)) redirect(`/${locale}/settings?error=1#appearance`);
  const { error } = await ctx.supabase.from("businesses").update({ accent }).eq("id", ctx.businessId);
  revalidatePath("/", "layout");
  redirect(`/${locale}/settings?${error ? "error=1" : "ok=1"}#appearance`);
}

const LOGO_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const LOGO_MAX_BYTES = 1024 * 1024;

/** Path of a logo inside the "logos" bucket, from its public address. */
function logoPath(url: string | null) {
  const marker = "/storage/v1/object/public/logos/";
  const i = url?.indexOf(marker) ?? -1;
  return url && i >= 0 ? decodeURIComponent(url.slice(i + marker.length)) : null;
}

export async function uploadLogo(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const back = `/${locale}/settings`;
  if (ctx.role !== "owner") redirect(`${back}?error=1#appearance`);

  const file = form.get("logo");
  if (!(file instanceof File) || file.size === 0) redirect(`${back}?error=logo#appearance`);
  const ext = LOGO_TYPES[file.type];
  if (!ext || file.size > LOGO_MAX_BYTES) redirect(`${back}?error=logo#appearance`);

  // A new file name each time, so phones never show an old cached logo
  const path = `${ctx.businessId}/logo-${Date.now()}.${ext}`;
  const bucket = ctx.supabase.storage.from("logos");
  const { error } = await bucket.upload(path, file, { contentType: file.type });
  if (error) {
    console.error("logo upload failed:", error.message);
    redirect(`${back}?error=1#appearance`);
  }
  const { data } = bucket.getPublicUrl(path);
  const { error: saveError } = await ctx.supabase
    .from("businesses")
    .update({ logo_url: data.publicUrl })
    .eq("id", ctx.businessId);
  if (saveError) redirect(`${back}?error=1#appearance`);

  const old = logoPath(ctx.logoUrl);
  if (old) await bucket.remove([old]);
  revalidatePath("/", "layout");
  redirect(`${back}?ok=1#appearance`);
}

export async function removeLogo(form: FormData) {
  const locale = localeOf(form);
  const ctx = await getContext(locale);
  const back = `/${locale}/settings`;
  if (ctx.role !== "owner") redirect(`${back}?error=1#appearance`);
  const { error } = await ctx.supabase.from("businesses").update({ logo_url: null }).eq("id", ctx.businessId);
  const old = logoPath(ctx.logoUrl);
  if (!error && old) await ctx.supabase.storage.from("logos").remove([old]);
  revalidatePath("/", "layout");
  redirect(`${back}?${error ? "error=1" : "ok=1"}#appearance`);
}
