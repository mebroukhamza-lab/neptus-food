import { Archive, Coffee, Pencil, Plus, Truck, UtensilsCrossed } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { FoodAvatar } from "@/components/FoodAvatar";
import { StockJar } from "@/components/StockJar";
import { CATEGORIES, type Category, productCategory } from "@/lib/emoji";
import { EmptyState } from "@/components/MovementList";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { addProduct, addStarterProducts, archiveProduct } from "@/lib/actions";
import { getContext, getStock, isLow, type ProductStock } from "@/lib/context";
import { fmtMoney, fmtQty } from "@/lib/format";
import { SubmitButton } from "@/components/SubmitButton";

const UNITS = ["kg", "g", "l", "ml", "piece", "pack"] as const;

/** Gauge fill: the minimum sits at 50%, so "twice the minimum" reads as full. */
function gauge(p: ProductStock) {
  if (p.min_level <= 0) return p.stock > 0 ? 100 : 0;
  return Math.max(0, Math.min(100, (p.stock / (p.min_level * 2)) * 100));
}

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ok?: string; error?: string; cat?: string }>;
}) {
  const { locale } = await params;
  const { ok, error, cat } = await searchParams;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "products" });
  const c = await getTranslations({ locale, namespace: "common" });

  const [stock, { data: suppliers }] = await Promise.all([
    getStock(ctx),
    ctx.supabase.from("suppliers").select("id, name").eq("business_id", ctx.businessId).order("name"),
  ]);
  const supplierName = new Map((suppliers ?? []).map((s) => [s.id as string, s.name as string]));
  // Low items first, then by name
  const sorted = [...stock].sort((a, b) => Number(isLow(b)) - Number(isLow(a)) || a.name.localeCompare(b.name));

  // Category filter: only the shelves this business actually has
  const counts = new Map<Category, number>();
  for (const p of stock) counts.set(productCategory(p.name), (counts.get(productCategory(p.name)) ?? 0) + 1);
  const shelves = CATEGORIES.filter((k) => counts.has(k));
  const active = (CATEGORIES as readonly string[]).includes(cat ?? "") ? (cat as Category) : null;
  const shown = active ? sorted.filter((p) => productCategory(p.name) === active) : sorted;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader section="products" title={t("title")} subtitle={t("help")} />
      <Notice ok={ok} error={error} okText={c("saved")} errorText={c("error")} />

      <details className="group card p-0" open={stock.length === 0 || undefined}>
        <summary className="flex cursor-pointer list-none items-center gap-3 p-5 font-bold text-ink-900 [&::-webkit-details-marker]:hidden">
          <span className="icon-chip size-10 rounded-xl bg-accent-500 text-white transition group-open:rotate-45">
            <Plus className="size-5" strokeWidth={2.6} />
          </span>
          {t("add")}
        </summary>
        <form action={addProduct} className="grid grid-cols-1 gap-4 border-t border-sand-100 p-5 md:grid-cols-6 md:items-end">
          <input type="hidden" name="locale" value={locale} />
          <div className="md:col-span-2">
            <label className="label" htmlFor="name">{t("name")}</label>
            <input className="input" id="name" name="name" required maxLength={80} />
          </div>
          <div>
            <label className="label" htmlFor="unit">{t("unit")}</label>
            <select className="input" id="unit" name="unit" defaultValue="kg">
              {UNITS.map((u) => (
                <option key={u} value={u}>{c(`units.${u}`)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="min_level">{t("minLevel")}</label>
            <input className="input" id="min_level" name="min_level" inputMode="decimal" placeholder="0" />
          </div>
          <div>
            <label className="label" htmlFor="unit_cost">{t("unitCost")}</label>
            <input className="input" id="unit_cost" name="unit_cost" inputMode="decimal" placeholder="0" />
          </div>
          <div>
            <label className="label" htmlFor="supplier_id">{t("supplier")}</label>
            <select className="input" id="supplier_id" name="supplier_id" defaultValue="">
              <option value="">{c("noSupplier")}</option>
              {(suppliers ?? []).map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <SubmitButton className="btn md:col-span-6">
            <Plus className="size-5" strokeWidth={2.6} /> {t("add")}
          </SubmitButton>
        </form>
      </details>

      {stock.length === 0 && (
        <section className="rounded-3xl border-2 border-dashed border-saffron-400/60 bg-saffron-100/50 p-5">
          <h2 className="font-display text-xl font-bold text-ink-900">{t("starterTitle")}</h2>
          <p className="text-sm text-sand-500">{t("starterNote")}</p>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {(
              [
                { pack: "cafe", icon: Coffee, title: t("starterCafe"), help: t("starterCafeHelp"), emoji: "☕ 🥛 🍊", tone: "bg-saffron-400 text-ink-900" },
                { pack: "restaurant", icon: UtensilsCrossed, title: t("starterResto"), help: t("starterRestoHelp"), emoji: "🍗 🍅 🍚", tone: "bg-paprika-500 text-white" },
              ] as const
            ).map(({ pack, icon: Icon, title, help, emoji, tone }) => (
              <form key={pack} action={addStarterProducts} className="flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-soft">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="pack" value={pack} />
                <div className="flex items-center gap-3">
                  <span className={`icon-chip ${tone}`}>
                    <Icon className="size-5" strokeWidth={2.4} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-ink-900">{title}</p>
                    <p className="text-sm text-sand-500">{help}</p>
                  </div>
                  <span className="hidden text-2xl tracking-widest sm:block" aria-hidden>{emoji}</span>
                </div>
                <SubmitButton className="btn w-full py-2.5 text-sm">
                  <Plus className="size-4" strokeWidth={2.6} /> {c("add")}
                </SubmitButton>
              </form>
            ))}
          </div>
        </section>
      )}

      {stock.length === 0 ? (
        <section className="card">
          <EmptyState text={t("empty")} hint={t("emptyHint")} emoji={["🥛", "🍅", "🥖"]} />
        </section>
      ) : (
        <>
        {shelves.length > 1 && (
          <nav className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label={t("categories")}>
            <a
              href={`/${locale}/products`}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                active ? "bg-surface text-ink-800 ring-1 ring-sand-200 hover:bg-sand-100" : "bg-ink-900 text-cream"
              }`}
            >
              {t("allCategories")} <span className="num opacity-60">{stock.length}</span>
            </a>
            {shelves.map((k) => (
              <a
                key={k}
                href={`/${locale}/products?cat=${k}`}
                aria-current={active === k ? "true" : undefined}
                className={`cat-${k} flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  active === k ? "cat-dot text-white" : "cat-tint cat-text hover:brightness-95"
                }`}
              >
                {active !== k && <span className="cat-dot size-2 rounded-full" />}
                {t(`cat.${k}`)} <span className="num opacity-70">{counts.get(k)}</span>
              </a>
            ))}
          </nav>
        )}
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((p) => {
            const low = isLow(p);
            const category = productCategory(p.name);
            return (
              <li
                key={p.product_id}
                className={`group relative flex flex-col gap-4 rounded-3xl border bg-surface p-4 shadow-soft transition hover:shadow-lift ${
                  low ? "border-paprika-100" : "border-sand-200/70"
                }`}
              >
                <div className="flex items-start gap-3">
                  <FoodAvatar name={p.name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <a
                      href={`/${locale}/products/${p.product_id}`}
                      className="block truncate font-display text-lg leading-tight font-bold text-ink-900 after:absolute after:inset-0 after:rounded-3xl hover:text-accent-600"
                    >
                      {p.name}
                    </a>
                    <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-sand-500">
                      <span className={`cat-${category} cat-text flex shrink-0 items-center gap-1 font-semibold`}>
                        <span className="cat-dot size-1.5 rounded-full" />
                        {t(`cat.${category}`)}
                      </span>
                      <span aria-hidden>·</span>
                      <Truck className="size-3.5 shrink-0" />
                      <span className="truncate">{p.supplier_id ? supplierName.get(p.supplier_id) : c("noSupplier")}</span>
                    </p>
                  </div>
                  <span className="relative z-10 flex items-center opacity-60 transition group-hover:opacity-100">
                    <a
                      href={`/${locale}/products/${p.product_id}`}
                      className="rounded-lg p-1.5 text-sand-500 transition hover:bg-ocean-50 hover:text-ocean-600"
                      title={c("edit")}
                      aria-label={`${c("edit")}: ${p.name}`}
                    >
                      <Pencil className="size-4" />
                    </a>
                  <form action={archiveProduct}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="product_id" value={p.product_id} />
                    <SubmitButton
                      className="rounded-lg p-1.5 text-sand-500 transition hover:bg-paprika-50 hover:text-accent-600"
                      title={t("archive")}
                      aria-label={`${t("archive")}: ${p.name}`}
                    >
                      <Archive className="size-4" />
                    </SubmitButton>
                  </form>
                  </span>
                </div>

                <div className="flex items-end gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="mb-2">
                      {low ? (
                        <span className="badge-low">{t("low")}</span>
                      ) : (
                        <span className="badge-ok">✓ {t("inStock")}</span>
                      )}
                    </div>
                    <p className={`text-3xl leading-none font-bold ${low ? "text-paprika-600" : "text-ink-900"}`}>
                      <span className="num" dir="ltr">{fmtQty(locale, p.stock)}</span>{" "}
                      <span className="text-sm font-semibold text-sand-500">{c(`units.${p.unit}`)}</span>
                    </p>
                    <div className="mt-2 flex flex-wrap justify-between gap-x-3 text-xs text-sand-500">
                      <span>
                        {t("minLevel")}: <span className="num" dir="ltr">{fmtQty(locale, p.min_level)}</span>
                      </span>
                      <span className="num" dir="ltr">
                        {fmtMoney(locale, p.unit_cost, c("currency"))} {t("perUnit", { unit: c(`units.${p.unit}`) })}
                      </span>
                    </div>
                  </div>
                  <StockJar
                    fill={Math.max(gauge(p), 4)}
                    low={low}
                    showMin={p.min_level > 0}
                    label={`${fmtQty(locale, p.stock)} / ${fmtQty(locale, p.min_level)}`}
                  />
                </div>
              </li>
            );
          })}
        </ul>
        </>
      )}
    </div>
  );
}
