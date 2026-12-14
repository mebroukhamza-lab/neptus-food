"use client";

import { useEffect } from "react";

/**
 * Rubber stamp shown after a delivery or a loss is saved ("+10 kg ✓ Oranges"),
 * with a short vibration on phones. It removes its details from the address,
 * so refreshing the page doesn't stamp again.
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
      navigator.vibrate?.(kind === "in" ? 40 : [30, 60, 30]);
    } catch {
      // vibration is optional
    }
    const url = new URL(window.location.href);
    url.searchParams.delete("p");
    url.searchParams.delete("q");
    window.history.replaceState(window.history.state, "", url);
  }, [kind]);

  return (
    <div role="status" className={`stamp ${kind === "in" ? "stamp-in" : "stamp-waste"}`}>
      <span className="text-[0.7rem] tracking-[0.25em]">{title}</span>
      <span className="text-3xl leading-tight tracking-tight" dir="ltr">
        {amount}
      </span>
      <span className="max-w-[60vw] truncate font-sans text-sm tracking-normal normal-case">{product}</span>
    </div>
  );
}
