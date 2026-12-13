"use client";

import { WifiOff } from "lucide-react";
import { useEffect, useState } from "react";

/** Registers the service worker and shows a banner while there is no connection. */
export function OfflineSupport({ text }: { text: string }) {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 bg-saffron-500 px-4 py-2 text-center text-sm font-bold text-ink-900 print:hidden"
    >
      <WifiOff className="size-4 shrink-0" /> {text}
    </div>
  );
}
