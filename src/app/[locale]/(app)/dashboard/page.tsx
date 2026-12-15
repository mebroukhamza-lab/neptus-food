import { ArrowRight, CircleCheck, ClipboardCheck, Package, PackagePlus, ShoppingBasket, Trash2 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { FoodAvatar } from "@/components/FoodAvatar";
import { EmptyState, MovementList } from "@/components/MovementList";
import { Notice } from "@/components/Notice";
import { WasteChart } from "@/components/WasteChart";
import { getContext, getStock, isLow } from "@/lib/context";
import { fmtMoney, fmtQty, numberLocale } from "@/lib/format";

const TZ = "Africa/Casablanca";

export default async function DashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ pw?: string }>;
}) {
  const { locale } = await params;
  const { pw } = await searchParams;
  const authT = await getTranslations({ locale, namespace: "auth" });
  const ctx = await getContext(locale);
  const t = await getTranslations({ locale, namespace: "dashboard" });
  const c = await getTranslations({ locale, namespace: "common" });
  const m = await getTranslations({ locale, namespace: "movement" });
  const nav = await getTranslations({ locale, namespace: "nav" });

  const stock = await getStock(ctx);
  const low = stock.filter(isLow).sort((a, b) => a.stock / a.min_level - b.stock / b.min_level);
  const stockValue = stock.reduce((sum, p) => sum + Math.max(0, p.stock) * p.unit_cost, 0);
  const health = stock.length ? Math.round(((stock.length - low.length) / stock.length) * 100) : 100;

  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
  const [{ data: waste }, { data: recent }] = await Promise.all([
    ctx.supabase
      .from("stock_movements")
      .select("qty, created_at, products(unit_cost)")
      .eq("business_id", ctx.businessId)
      .eq("type", "waste")
      .gte("created_at", weekAgo),
    ctx.supabase
      .from("stock_movements")
      .select("id, type, qty, created_at, products(name, unit)")
      .eq("business_id", ctx.businessId)
      .order("created_at", { ascending: false })
      .limit(7),
  ]);

  const wasteValue = (waste ?? []).reduce((sum, w) => {
    const cost = Number((w.products as unknown as { unit_cost: number } | null)?.unit_cost ?? 0);
    return sum + -Number(w.qty) * cost;
  }, 0);

  // Losses per day for the chart: today and the 6 days before, in Moroccan time
  const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d); // YYYY-MM-DD
  const wasteByDay = new Map<string, number>();
  for (const w of waste ?? []) {
    const cost = Number((w.products as unknown as { unit_cost: number } | null)?.unit_cost ?? 0);
    const k = dayKey(new Date(w.created_at as string));
    wasteByDay.set(k, (wasteByDay.get(k) ?? 0) + -Number(w.qty) * cost);
  }
  const fmtDay = (d: Date, o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(numberLocale(locale), { ...o, timeZone: TZ }).format(d);
  const chartDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 24 * 3600 * 1000);
    const value = wasteByDay.get(dayKey(d)) ?? 0;
    return {
      key: dayKey(d),
      short: fmtDay(d, { weekday: "short" }),
      long: fmtDay(d, { weekday: "long", day: "numeric", month: "long" }),
      value,
      valueLabel: fmtMoney(locale, value, c("currency")),
      isToday: i === 6,
    };
  });

  const now = new Date();
  const today = new Intl.DateTimeFormat(numberLocale(locale), {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: TZ,
  }).format(now);

  const tiles: { label: string; value: string; note?: string }[] = [
    {
      label: t("health"),
      value: `${health}%`,
      note: low.length > 0 ? t("lowBanner", { count: low.length }) : t("allGood"),
    },
    { label: t("stockValue"), value: fmtMoney(locale, stockValue, c("currency")) },
    { label: t("wasteWeek"), value: fmtMoney(locale, wasteValue, c("currency")) },
    { label: t("productCount"), value: String(stock.length) },
  ];

  const quick = [
    { href: "stock-in", label: nav("stockIn"), icon: PackagePlus },
    { href: "waste", label: nav("waste"), icon: Trash2 },
    { href: "count", label: nav("count"), icon: ClipboardCheck },
    { href: "order", label: nav("order"), icon: ShoppingBasket },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Notice ok={pw} okText={authT("passwordUpdated")} errorText="" />
      {/* Page header: the day and the place, one action when something runs low */}
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-3xl leading-tight font-medium text-ink-900 first-letter:uppercase">{today}</h1>
          <p className="mt-1 truncate text-sand-500">{ctx.businessName}</p>
        </div>
        {stock.length > 0 &&
          (low.length > 0 ? (
            <a href={`/${locale}/order`} className="btn group gap-3 self-start py-2.5 ps-3 pe-4 md:self-auto">
              <span className="flex -space-x-2 rtl:space-x-reverse">
                {low.slice(0, 3).map((p) => (
                  <span key={p.product_id} className="rounded-lg ring-2 ring-accent-500">
                    <FoodAvatar name={p.name} size="sm" />
                  </span>
                ))}
              </span>
              {t("lowBanner", { count: low.length })}
              <ArrowRight className="size-4 rtl:-scale-x-100" strokeWidth={1.5} />
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 self-start text-sm font-medium text-mint-700 md:self-auto">
              <CircleCheck className="size-4" strokeWidth={1.5} /> {t("okBanner")}
            </span>
          ))}
      </header>

      {/* Stats: a label and a figure, nothing else */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {tiles.map(({ label, value, note }) => (
          <div key={label} className="card flex flex-col gap-2">
            <p className="text-sm text-sand-500">{label}</p>
            <p className="num text-xl leading-none font-medium whitespace-nowrap text-ink-900 sm:text-2xl xl:text-3xl" dir="ltr">
              {value}
            </p>
            {note && <p className="text-xs text-sand-500">{note}</p>}
          </div>
        ))}
      </div>

      {/* Losses, last 7 days */}
      {stock.length > 0 && (
        <section className="card">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold">{t("wasteChart")}</h2>
              <p className="text-sm text-sand-500">{t("wasteChartHelp")}</p>
            </div>
            <a href={`/${locale}/waste`} className="rounded-md text-end transition-colors duration-150 hover:text-accent-600">
              <span className="num block text-2xl font-medium" dir="ltr">
                {fmtMoney(locale, wasteValue, c("currency"))}
              </span>
              <span className="text-xs text-sand-500">{t("wasteWeek")}</span>
            </a>
          </div>
          <WasteChart
            days={chartDays}
            caption={t("wasteChart")}
            todayLabel={t("today")}
            emptyLabel={t("wasteChartEmpty")}
          />
        </section>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {quick.map(({ href, label, icon: Icon }) => (
          <a
            key={href}
            href={`/${locale}/${href}`}
            className="flex h-12 items-center gap-3 rounded-xl border border-sand-200/70 bg-surface px-4 font-medium text-ink-800 shadow-soft transition-colors duration-150 hover:bg-sand-100"
          >
            <Icon className="size-[18px] shrink-0 text-sand-500" strokeWidth={1.5} />
            <span className="truncate">{label}</span>
          </a>
        ))}
      </div>

      {stock.length === 0 ? (
        <div className="card flex flex-col items-center gap-4 py-14 text-center">
          <Package className="size-8 text-sand-500" strokeWidth={1.5} aria-hidden />
          <p className="font-display text-lg font-semibold">{t("getStarted")}</p>
          <a className="btn" href={`/${locale}/products`}>{c("add")}</a>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          {/* The order slip: a till ticket, the signature of the app */}
          <section className="ticket self-start px-5 pt-5 pb-6 lg:col-span-3">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">{t("lowList")}</h2>
              {low.length > 0 && (
                <a className="text-sm font-medium text-paprika-600 hover:underline" href={`/${locale}/order`}>
                  {t("orderNow")} <span className="inline-block rtl:-scale-x-100">→</span>
                </a>
              )}
            </div>
            <div className="ticket-rule mb-4" />
            {low.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center">
                <CircleCheck className="size-6 text-mint-700" strokeWidth={1.5} aria-hidden />
                <p className="font-medium text-mint-700">{t("allGood")}</p>
              </div>
            ) : (
              <ul className="flex flex-col gap-4">
                {low.map((p) => {
                  const pct = Math.max(0, Math.min(100, (p.stock / p.min_level) * 100));
                  return (
                    <li key={p.product_id} className="flex items-center gap-3">
                      <FoodAvatar name={p.name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="truncate font-medium">{p.name}</span>
                          <span className="leader" aria-hidden />
                          <span className="shrink-0 text-sm">
                            <span className="num font-medium text-paprika-600" dir="ltr">
                              {fmtQty(locale, p.stock)} / {fmtQty(locale, p.min_level)}
                            </span>{" "}
                            <span className="text-sand-500">{c(`units.${p.unit}`)}</span>
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand-100">
                          <div className="h-full rounded-full bg-paprika-500" style={{ width: `${Math.max(pct, 4)}%` }} />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card lg:col-span-2">
            <h2 className="mb-1 font-display text-lg font-semibold">{t("recent")}</h2>
            {(recent ?? []).length === 0 ? (
              <EmptyState text={t("noMovements")} hint={t("noMovementsHint")} icon={PackagePlus} action={{ href: `/${locale}/stock-in`, label: t("firstDelivery") }} />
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
