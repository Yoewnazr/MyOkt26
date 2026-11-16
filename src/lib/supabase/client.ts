import { createBrowserClient } from "@supabase/ssr";

/**
 * Supabase browser client (client components only).
 *
 * Uses the public anon key — all data access is constrained by Row Level
 * Security on the database side. The service role key is never exposed here.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
