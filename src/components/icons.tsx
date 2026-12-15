import {
  ChartColumn,
  ChefHat,
  ClipboardCheck,
  LayoutDashboard,
  Package,
  PackagePlus,
  Settings,
  ShoppingBasket,
  Trash2,
  Truck,
  type LucideIcon,
} from "lucide-react";

/** One icon per section, shared by the navigation and the page headers. */
export const sectionIcons = {
  dashboard: LayoutDashboard,
  "stock-in": PackagePlus,
  waste: Trash2,
  count: ClipboardCheck,
  order: ShoppingBasket,
  products: Package,
  suppliers: Truck,
  recipes: ChefHat,
  report: ChartColumn,
  settings: Settings,
} satisfies Record<string, LucideIcon>;

export type Section = keyof typeof sectionIcons;

/** Icon chips are neutral: the icon takes the text color, the content carries the color. */
export const sectionTone: Record<Section, string> = {
  dashboard: "bg-sand-100 text-ink-700",
  "stock-in": "bg-sand-100 text-ink-700",
  waste: "bg-sand-100 text-ink-700",
  count: "bg-sand-100 text-ink-700",
  order: "bg-sand-100 text-ink-700",
  products: "bg-sand-100 text-ink-700",
  suppliers: "bg-sand-100 text-ink-700",
  recipes: "bg-sand-100 text-ink-700",
  report: "bg-sand-100 text-ink-700",
  settings: "bg-sand-100 text-ink-700",
};
