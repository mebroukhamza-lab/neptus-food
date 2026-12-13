"use client";

import { LoaderCircle } from "lucide-react";
import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";

/**
 * Submit button that shows a spinner and blocks double clicks while its form
 * is being sent. The button's own icon is hidden during that time.
 */
export function SubmitButton({ children, className = "", disabled, ...props }: ComponentProps<"button">) {
  const { pending } = useFormStatus();
  return (
    <button
      {...props}
      type="submit"
      disabled={pending || disabled}
      aria-busy={pending}
      className={`${className} disabled:cursor-wait aria-busy:opacity-80 aria-busy:[&>svg:not(.spinner)]:hidden`}
    >
      {pending && <LoaderCircle className="spinner size-5 shrink-0 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
