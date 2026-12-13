import { CircleAlert, CircleCheck } from "lucide-react";

/** Success or error banner driven by ?ok=1 / ?error=1 after a form submit. */
export function Notice({ ok, error, okText, errorText }: {
  ok?: string;
  error?: string;
  okText: string;
  errorText: string;
}) {
  if (error) {
    return (
      <p className="flex items-center gap-2 rounded-2xl bg-paprika-50 px-4 py-3 text-sm font-semibold text-paprika-700 ring-1 ring-paprika-100">
        <CircleAlert className="size-5 shrink-0" /> {errorText}
      </p>
    );
  }
  if (ok) {
    return (
      <p className="flex items-center gap-2 rounded-2xl bg-mint-50 px-4 py-3 text-sm font-semibold text-mint-700 ring-1 ring-mint-100">
        <CircleCheck className="size-5 shrink-0" /> {okText}
      </p>
    );
  }
  return null;
}
