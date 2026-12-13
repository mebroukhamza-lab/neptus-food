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

/** Icon-chip colors per section: brand blue for overview, food colors for actions. */
export const sectionTone: Record<Section, string> = {
  dashboard: "bg-ocean-100 text-ocean-600",
  "stock-in": "bg-mint-100 text-mint-700",
  waste: "bg-paprika-100 text-paprika-600",
  count: "bg-saffron-100 text-saffron-600",
  order: "bg-mint-100 text-mint-700",
  products: "bg-ocean-100 text-ocean-600",
  suppliers: "bg-sand-100 text-ink-700",
  recipes: "bg-paprika-100 text-paprika-600",
  report: "bg-ocean-100 text-ocean-600",
  settings: "bg-sand-100 text-ink-700",
};
