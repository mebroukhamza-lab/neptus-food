import { AlertTriangle, ArrowRight, Coins, Package, PackagePlus, ShoppingBasket, Trash2, ClipboardCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EmptyState, MovementList } from "@/components/MovementList";
import { getContext, getStock, isLow } from "@/lib/context";
import { fmtMoney, fmtQty, numberLocale } from "@/lib/format";

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "dashboard" });
  const c = await getTranslations({ locale, namespace: "common" });
  const m = await getTranslations({ locale, namespace: "movement" });
  const nav = await getTranslations({ locale, namespace: "nav" });

  const stock = await getStock(ctx);
  const low = stock.filter(isLow);
  const stockValue = stock.reduce((sum, p) => sum + Math.max(0, p.stock) * p.unit_cost, 0);

  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
  const [{ data: waste }, { data: recent }] = await Promise.all([
    ctx.supabase
      .from("stock_movements")
      .select("qty, products(unit_cost)")
      .eq("business_id", ctx.businessId)
      .eq("type", "waste")
      .gte("created_at", weekAgo),
    ctx.supabase
      .from("stock_movements")
      .select("id, type, qty, created_at, products(name, unit)")
      .eq("business_id", ctx.businessId)
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const wasteValue = (waste ?? []).reduce((sum, w) => {
    const cost = Number((w.products as unknown as { unit_cost: number } | null)?.unit_cost ?? 0);
    return sum + -Number(w.qty) * cost;
  }, 0);

  const today = new Intl.DateTimeFormat(numberLocale(locale), { weekday: "long", day: "numeric", month: "long" }).format(
    new Date(),
  );

  const tiles = [
    {
      label: t("lowStock"),
      value: String(low.length),
      icon: AlertTriangle,
      tone: low.length > 0 ? "bg-paprika-500 text-white" : "bg-mint-100 text-mint-700",
      highlight: low.length > 0,
    },
    { label: t("stockValue"), value: fmtMoney(locale, stockValue, c("currency")), icon: Coins, tone: "bg-saffron-100 text-saffron-600" },
    { label: t("wasteWeek"), value: fmtMoney(locale, wasteValue, c("currency")), icon: Trash2, tone: "bg-paprika-100 text-paprika-600" },
    { label: t("productCount"), value: String(stock.length), icon: Package, tone: "bg-ocean-100 text-ocean-600" },
  ];

  const quick = [
    { href: "stock-in", label: nav("stockIn"), icon: PackagePlus, tone: "bg-mint-100 text-mint-700" },
    { href: "waste", label: nav("waste"), icon: Trash2, tone: "bg-paprika-100 text-paprika-600" },
    { href: "count", label: nav("count"), icon: ClipboardCheck, tone: "bg-saffron-100 text-saffron-600" },
    { href: "order", label: nav("order"), icon: ShoppingBasket, tone: "bg-ocean-100 text-ocean-600" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-sm font-semibold text-sand-500 capitalize">{today}</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-ink-900 md:text-4xl">
          {t("hello")}, <span className="text-paprika-500">{ctx.businessName}</span>
        </h1>
        <p className="mt-1 text-sand-500">{t("subtitle")}</p>
      </header>

      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {tiles.map(({ label, value, icon: Icon, tone, highlight }) => (
          <div
            key={label}
            className={`card flex flex-col gap-4 ${highlight ? "border-paprika-100 bg-paprika-50" : ""}`}
          >
            <span className={`icon-chip ${tone}`}>
              <Icon className="size-5" strokeWidth={2.4} />
            </span>
            <div>
              <p className="font-display text-2xl font-extrabold tracking-tight text-ink-900 md:text-3xl" dir="ltr">
                {value}
              </p>
              <p className="mt-0.5 text-sm font-medium text-sand-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {quick.map(({ href, label, icon: Icon, tone }) => (
          <a
            key={href}
            href={`/${locale}/${href}`}
            className="group flex items-center gap-3 rounded-2xl border border-sand-200/70 bg-white px-4 py-3 font-bold text-ink-800 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
          >
            <span className={`icon-chip size-9 rounded-xl ${tone}`}>
              <Icon className="size-4.5" strokeWidth={2.4} />
            </span>
            <span className="truncate">{label}</span>
          </a>
        ))}
      </div>

      {stock.length === 0 ? (
        <div className="card flex flex-col items-center gap-4 py-12 text-center">
          <span className="icon-chip size-16 bg-paprika-100 text-paprika-600">
            <Package className="size-8" />
          </span>
          <p className="text-lg font-semibold">{t("getStarted")}</p>
          <a className="btn" href={`/${locale}/products`}>{c("add")}</a>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-5">
          <section className="card lg:col-span-3">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-extrabold">{t("lowList")}</h2>
              {low.length > 0 && (
                <a className="btn px-4 py-2 text-sm" href={`/${locale}/order`}>
                  {t("orderNow")} <ArrowRight className="size-4 rtl:-scale-x-100" />
                </a>
              )}
            </div>
            {low.length === 0 ? (
              <p className="rounded-2xl bg-mint-50 px-4 py-6 text-center font-semibold text-mint-700">{t("allGood")}</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {low.map((p) => {
                  const pct = Math.max(0, Math.min(100, (p.stock / p.min_level) * 100));
                  return (
                    <li key={p.product_id}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold">{p.name}</span>
                        <span className="text-sm font-bold text-paprika-600" dir="ltr">
                          {fmtQty(locale, p.stock)} / {fmtQty(locale, p.min_level)}{" "}
                          <span className="font-semibold text-sand-500">{c(`units.${p.unit}`)}</span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sand-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-paprika-500 to-saffron-400"
                          style={{ width: `${Math.max(pct, 4)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card lg:col-span-2">
            <h2 className="mb-1 font-display text-lg font-extrabold">{t("recent")}</h2>
            {(recent ?? []).length === 0 ? (
              <EmptyState text={t("noMovements")} />
            ) : (
              <MovementList
                locale={locale}
                unitLabel={(u) => c(`units.${u}`)}
                empty={t("noMovements")}
                rows={(recent ?? []).map((r) => ({
                  id: r.id,
                  qty: Number(r.qty),
                  created_at: r.created_at,
                  label: m(r.type),
                  product: r.products as unknown as { name: string; unit: string } | null,
                }))}
              />
            )}
          </section>
        </div>
      )}
    </div>
  );
}
