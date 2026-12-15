import Image from "next/image";

/** Neptus planet + "Neptus Food" wordmark. `tone="light"` for dark backgrounds. */
export function Logo({ tone = "dark", size = 40 }: { tone?: "dark" | "light"; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5" dir="ltr">
      <Image
        src="/neptus-logo.webp"
        alt=""
        width={size}
        height={size}
        priority
        className="rounded-full"
      />
      <span className="font-display text-lg leading-none font-semibold">
        <span className={tone === "light" ? "text-white" : "text-ink-900"}>Neptus</span>{" "}
        <span className="text-paprika-500">Food</span>
      </span>
    </span>
  );
}
