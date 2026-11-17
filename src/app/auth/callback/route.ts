import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

/**
 * Supabase auth callback: exchanges the `code` from an email confirmation or
 * password recovery link for a session, then honours the `next` query
 * parameter (defaulting to /dashboard). This is the redirect target for the
 * password reset flow (`/forgot-password` → `/reset-password`).
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Only allow internal redirects to avoid open-redirect abuse.
      const safeNext = next.startsWith("/") ? next : "/dashboard";
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
  }

  // Missing or invalid code — send the user to login.
  return NextResponse.redirect(`${origin}/login`);
}