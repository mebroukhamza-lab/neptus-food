import { ArrowRight, CircleCheck, ClipboardCheck, Coins, Package, PackagePlus, ShoppingBasket, Trash2 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { FoodAvatar } from "@/components/FoodAvatar";
import { FoodPattern } from "@/components/FoodPattern";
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
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: TZ }).format(now));
  const greeting = hour < 12 ? t("morning") : hour < 18 ? t("afternoon") : t("evening");
  const today = new Intl.DateTimeFormat(numberLocale(locale), {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: TZ,
  }).format(now);

  const tiles = [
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
      <Notice ok={pw} okText={authT("passwordUpdated")} errorText="" />
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[2rem] bg-navy p-6 text-white md:p-8">
        <FoodPattern className="text-white/[0.06]" rows={3} cols={9} />
        <div className="pointer-events-none absolute -end-20 -top-24 size-80 rounded-full bg-paprika-500/35 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold text-white/60 first-letter:uppercase">{today}</p>
            <h1 className="mt-1 font-display text-3xl leading-tight font-bold md:text-4xl">
              {greeting}, <span className="text-saffron-400">{ctx.businessName}</span>
            </h1>
            <p className="mt-1 text-white/70">{t("subtitle")}</p>
          </div>
          {stock.length > 0 &&
            (low.length > 0 ? (
              <a
                href={`/${locale}/order`}
                className="btn group gap-3 self-start bg-paprika-500 py-2.5 ps-3 pe-4 [--key:color-mix(in_srgb,var(--color-paprika-500)_68%,black)] hover:bg-paprika-600 md:self-auto"
              >
                <span className="flex -space-x-2 rtl:space-x-reverse">
                  {low.slice(0, 3).map((p) => (
                    <span key={p.product_id} className="rounded-xl ring-2 ring-paprika-500">
                      <FoodAvatar name={p.name} size="sm" />
                    </span>
                  ))}
                </span>
                {t("lowBanner", { count: low.length })}
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:-scale-x-100" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 self-start rounded-2xl bg-mint-600 px-4 py-2.5 font-bold md:self-auto">
                <CircleCheck className="size-5" /> {t("okBanner")}
              </span>
            ))}
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <div className="card col-span-2 flex items-center gap-4 xl:col-span-1">
          <div
            className="relative grid size-18 shrink-0 place-items-center rounded-full"
            style={{
              background: `conic-gradient(var(--color-mint-600) ${health * 3.6}deg, var(--color-paprika-100) 0deg)`,
            }}
          >
            <span className="num grid size-14 place-items-center rounded-full bg-surface text-lg font-bold" dir="ltr">
              {health}%
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-display text-base leading-tight font-bold">{t("health")}</p>
            <p className="text-sm text-sand-500">
              {low.length > 0 ? t("lowBanner", { count: low.length }) : t("allGood")}
            </p>
          </div>
        </div>
        {tiles.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="card flex flex-col gap-4">
            <span className={`icon-chip ${tone}`}>
              <Icon className="size-5" strokeWidth={2.4} />
            </span>
            <div>
              <p className="num text-xl font-bold whitespace-nowrap sm:text-2xl md:text-[1.6rem]" dir="ltr">
                {value}
              </p>
              <p className="mt-0.5 text-sm font-medium text-sand-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Losses, last 7 days */}
      {stock.length > 0 && (
        <section className="card">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold">{t("wasteChart")}</h2>
              <p className="text-sm text-sand-500">{t("wasteChartHelp")}</p>
            </div>
            <a href={`/${locale}/waste`} className="text-end">
              <span className="num block text-2xl font-bold text-paprika-600" dir="ltr">
                {fmtMoney(locale, wasteValue, c("currency"))}
              </span>
              <span className="text-xs font-medium text-sand-500">{t("wasteWeek")}</span>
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
        {quick.map(({ href, label, icon: Icon, tone }) => (
          <a
            key={href}
            href={`/${locale}/${href}`}
            className="group flex items-center gap-3 rounded-2xl border border-sand-200/70 bg-surface px-4 py-3.5 font-bold text-ink-800 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
          >
            <span className={`icon-chip size-10 rounded-xl ${tone}`}>
              <Icon className="size-5" strokeWidth={2.4} />
            </span>
            <span className="truncate">{label}</span>
          </a>
        ))}
      </div>

      {stock.length === 0 ? (
        <div className="card flex flex-col items-center gap-4 py-14 text-center">
          <span className="flex gap-2 text-4xl" aria-hidden>🥛 🍅 ☕ 🍗</span>
          <p className="font-display text-xl font-bold">{t("getStarted")}</p>
          <a className="btn" href={`/${locale}/products`}>{c("add")}</a>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <section className="card lg:col-span-3">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold">{t("lowList")}</h2>
              {low.length > 0 && (
                <a className="text-sm font-bold text-paprika-600 hover:underline" href={`/${locale}/order`}>
                  {t("orderNow")} →
                </a>
              )}
            </div>
            {low.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl bg-mint-50 py-10 text-center">
                <span className="text-4xl" aria-hidden>👨‍🍳</span>
                <p className="font-semibold text-mint-700">{t("allGood")}</p>
              </div>
            ) : (
              <ul className="flex flex-col gap-4">
                {low.map((p) => {
                  const pct = Math.max(0, Math.min(100, (p.stock / p.min_level) * 100));
                  return (
                    <li key={p.product_id} className="flex items-center gap-3">
                      <FoodAvatar name={p.name} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="truncate font-bold">{p.name}</span>
                          <span className="shrink-0 text-sm font-bold text-paprika-600">
                            <span dir="ltr">
                              {fmtQty(locale, p.stock)} / {fmtQty(locale, p.min_level)}
                            </span>{" "}
                            <span className="font-semibold text-sand-500">{c(`units.${p.unit}`)}</span>
                          </span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-paprika-500 to-saffron-400 rtl:bg-gradient-to-l"
                            style={{ width: `${Math.max(pct, 4)}%` }}
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card lg:col-span-2">
            <h2 className="mb-1 font-display text-xl font-bold">{t("recent")}</h2>
            {(recent ?? []).length === 0 ? (
              <EmptyState text={t("noMovements")} hint={t("noMovementsHint")} emoji={["📦", "🧾", "🥕"]} action={{ href: `/${locale}/stock-in`, label: t("firstDelivery") }} />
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
