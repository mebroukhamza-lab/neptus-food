import { Beef, Carrot, Croissant, CupSoda, Milk, Package, ShoppingBasket, UtensilsCrossed, type LucideIcon } from "lucide-react";
import { type Category, productCategory } from "@/lib/emoji";

const SIZES = {
  sm: { box: "size-9 rounded-xl", icon: "size-4" },
  md: { box: "size-11 rounded-xl", icon: "size-5" },
  lg: { box: "size-14 rounded-2xl", icon: "size-6" },
} as const;

/** One line icon per shelf, drawn in the shelf's color. */
const ICONS: Record<Category, LucideIcon> = {
  produce: Carrot,
  dairy: Milk,
  bakery: Croissant,
  protein: Beef,
  drinks: CupSoda,
  grocery: ShoppingBasket,
  supplies: Package,
  other: UtensilsCrossed,
};

/** Square tile with the product's shelf icon, tinted with the shelf color. */
export function FoodAvatar({ name, size = "md" }: { name: string; size?: keyof typeof SIZES }) {
  const category = productCategory(name);
  const Icon = ICONS[category];
  return (
    <span
      aria-hidden
      className={`cat-${category} cat-tint cat-text inline-flex shrink-0 items-center justify-center ${SIZES[size].box}`}
    >
      <Icon className={SIZES[size].icon} strokeWidth={2} />
    </span>
  );
}
