import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Supabase email links (password reset, email confirmation) come back here with
 * a one-time ?code=. We exchange it for a session, then continue to ?next=.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? `/${locale}/dashboard`;
  // Only allow same-site paths, never an outside URL
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : `/${locale}/dashboard`;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
  }
  return NextResponse.redirect(new URL(`/${locale}/forgot?error=invalid`, url.origin));
}
