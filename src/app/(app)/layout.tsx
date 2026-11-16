import type { Metadata } from "next";

import { AppShell } from "@/components/app-shell/app-shell";
import { getCurrentUser } from "@/lib/supabase/server";
import { getProfile } from "@/lib/data";

export const metadata: Metadata = {
  title: "Dashboard",
};

// The authenticated shell reads the session (cookies) on every request, so
// these routes must be rendered dynamically rather than prerendered.
export const instant = false;

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();
  const profile = user ? await getProfile(user.id) : null;

  return (
    <AppShell
      displayName={profile?.display_name ?? user?.email ?? "User"}
      avatarUrl={profile?.avatar_url ?? null}
      email={user?.email ?? null}
    >
      {children}
    </AppShell>
  );
}
