"use client";

import { Printer } from "lucide-react";

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn-secondary px-4 py-2 text-sm">
      <Printer className="size-4" /> {label}
    </button>
  );
}
