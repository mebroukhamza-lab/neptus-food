import { LoaderCircle } from "lucide-react";

/** Shown inside the app frame while the next page loads. */
export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="flex items-center gap-4">
        <div className="size-12 animate-pulse rounded-2xl bg-sand-200/70" />
        <div className="flex flex-col gap-2">
          <div className="h-7 w-48 animate-pulse rounded-lg bg-sand-200/70" />
          <div className="h-4 w-64 animate-pulse rounded-lg bg-sand-200/50" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-3xl bg-surface shadow-soft" />
        ))}
      </div>
      <div className="flex h-64 items-center justify-center rounded-3xl bg-surface shadow-soft">
        <LoaderCircle className="size-8 animate-spin text-accent-500" />
      </div>
    </div>
  );
}
