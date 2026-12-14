"use client";

import dynamic from "next/dynamic";
import { type ReactNode, useEffect, useState } from "react";
import type { ScreenData } from "./HeroScene";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Hero visual: the flat app preview first (server rendered, no wait),
 * replaced by the 3D scene once WebGL has drawn its first frame.
 */
export function HeroVisual({
  fallback,
  screen,
  badge,
  alert,
  rtl,
  label,
}: {
  fallback: ReactNode;
  screen: ScreenData;
  badge: string;
  alert: string;
  rtl: boolean;
  label: string;
}) {
  const [can3d, setCan3d] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCan3d(hasWebGL());
  }, []);
  return (
    <figure aria-label={label} className="relative mx-auto aspect-[4/5] w-full max-w-md lg:max-w-none">
      <div
        aria-hidden={ready}
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          ready ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        {fallback}
      </div>
      {can3d && (
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 transition-opacity duration-700 lg:-inset-y-12 lg:start-0 lg:-end-24 ease-[cubic-bezier(0.22,1,0.36,1)] ${ready ? "opacity-100" : "opacity-0"}`}
        >
          <HeroScene screen={screen} badge={badge} alert={alert} rtl={rtl} onReady={() => setReady(true)} />
        </div>
      )}
    </figure>
  );
}
