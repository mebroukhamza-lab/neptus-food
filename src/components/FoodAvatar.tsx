import { emojiTint, productEmoji } from "@/lib/emoji";

const SIZES = {
  sm: "size-9 rounded-xl text-lg",
  md: "size-11 rounded-2xl text-2xl",
  lg: "size-14 rounded-2xl text-3xl",
} as const;

/** Rounded tile with the product's food emoji. */
export function FoodAvatar({ name, size = "md" }: { name: string; size?: keyof typeof SIZES }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center leading-none ${SIZES[size]} ${emojiTint(name)}`}
    >
      {productEmoji(name)}
    </span>
  );
}
