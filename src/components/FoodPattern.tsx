import {
  Apple,
  Carrot,
  Cherry,
  ChefHat,
  Citrus,
  Coffee,
  CookingPot,
  Croissant,
  CupSoda,
  Egg,
  Fish,
  IceCreamCone,
  Milk,
  Pizza,
  Salad,
  Sandwich,
  Soup,
  Wheat,
} from "lucide-react";

const ICONS = [Coffee, Croissant, Carrot, ChefHat, Citrus, Soup, Pizza, Egg, Wheat, Milk, Fish, Salad, Apple, CookingPot, Sandwich, IceCreamCone, Cherry, CupSoda];

/**
 * Scattered line-art food doodles, used as a background texture on brand
 * panels. Positions are fixed (no randomness) so server and client match.
 */
export function FoodPattern({ className = "text-white/[0.07]", rows = 6, cols = 6 }: {
  className?: string;
  rows?: number;
  cols?: number;
}) {
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const Icon = ICONS[(i * 7 + r) % ICONS.length];
      const top = ((r + 0.5) / rows) * 100 + (c % 2 ? 4 : -4);
      const left = ((c + 0.5) / cols) * 100 + (r % 2 ? 3 : -3);
      const rotate = ((i * 37) % 50) - 25;
      cells.push(
        <Icon
          key={i}
          className="absolute size-9"
          strokeWidth={1.5}
          style={{ top: `${top}%`, left: `${left}%`, transform: `translate(-50%, -50%) rotate(${rotate}deg)` }}
        />,
      );
    }
  }
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {cells}
    </div>
  );
}
