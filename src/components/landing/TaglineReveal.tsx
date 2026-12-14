"use client";

import { useEffect, useRef } from "react";

/**
 * Large tagline whose words go from muted to full ink one at a time,
 * in reading order, as each crosses a line 40% from the bottom of the screen.
 * Lines are separated by "\n".
 */
export function TaglineReveal({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const words = Array.from(ref.current?.querySelectorAll<HTMLElement>(".lp-word") ?? []);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          // Keep reading order: switch on every earlier word too
          const index = words.indexOf(el);
          for (const w of words.slice(0, index + 1)) w.setAttribute("data-on", "");
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -40% 0px" },
    );
    words.forEach((w) => io.observe(w));
    return () => io.disconnect();
  }, []);

  const lines = text.split("\n");
  return (
    <p ref={ref} className="heading-3 md:heading-2 mx-auto max-w-[680px] text-center text-ink-900">
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.split(" ").map((word, wi) => (
            <span key={wi}>
              <span className="lp-word">{word}</span>{" "}
            </span>
          ))}
        </span>
      ))}
    </p>
  );
}
