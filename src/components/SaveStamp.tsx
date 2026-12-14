"use client";

import { Check, Minus } from "lucide-react";
import { useEffect } from "react";

/**
 * Confirmation slip shown after a delivery or a loss is saved
 * ("Received · +10 kg · Oranges"), with a short vibration on phones.
 * It removes its details from the address, so refreshing doesn't show it again.
 */
export function SaveStamp({
  kind,
  title,
  amount,
  product,
}: {
  kind: "in" | "waste";
  title: string;
  amount: string;
  product: string;
}) {
  useEffect(() => {
    try {
      navigator.vibrate?.(kind === "in" ? 30 : [20, 50, 20]);
    } catch {
      // vibration is optional
    }
    const url = new URL(window.location.href);
    url.searchParams.delete("p");
    url.searchParams.delete("q");
    window.history.replaceState(window.history.state, "", url);
  }, [kind]);

  const Icon = kind === "in" ? Check : Minus;
  return (
    <div role="status" className={`stamp ${kind === "in" ? "stamp-in" : "stamp-waste"}`}>
      <span className="stamp-icon">
        <Icon className="size-4" strokeWidth={3} />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-[0.68rem] font-semibold tracking-[0.14em] text-sand-500 uppercase">{title}</span>
        <span className="flex min-w-0 items-baseline gap-2">
          <span className="num text-lg font-bold" dir="ltr">
            {amount}
          </span>
          <span className="truncate text-sm font-semibold text-ink-900">{product}</span>
        </span>
      </span>
    </div>
  );
}
